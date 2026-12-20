import supabase from './db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from './_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const ctx = await requireAdmin(req, res, 'inventory');
      if (!ctx) return;

      const [{ data: variants, error: variantsError }, { data: movements, error: movementsError }] =
        await Promise.all([
          supabase
            .from('product_variants')
            .select(
              '*, product:products(id, name, slug, is_active, archived_at), prices:prices(*), inventory:inventory(*)',
            )
            .order('id', { ascending: true }),
          supabase
            .from('stock_movements')
            .select('*, variant:product_variants(sku, product:products(name))')
            .order('created_at', { ascending: false })
            .limit(100),
        ]);

      if (variantsError) throw variantsError;
      if (movementsError) throw movementsError;

      const rows = (variants || []).map((variant) => {
        const price = (variant.prices || [])[0];
        const inventory = (variant.inventory || [])[0];
        return {
          id: variant.id,
          sku: variant.sku,
          attributes: variant.attributes || {},
          is_active: variant.is_active,
          product_id: variant.product?.id,
          product_name: variant.product?.name || '—',
          product_slug: variant.product?.slug,
          product_active: Boolean(variant.product?.is_active) && !variant.product?.archived_at,
          price_minor: price?.amount_minor ?? null,
          currency: price?.currency || 'EUR',
          quantity_on_hand: inventory?.quantity_on_hand ?? 0,
          quantity_reserved: inventory?.quantity_reserved ?? 0,
          available: Math.max(
            0,
            (inventory?.quantity_on_hand ?? 0) - (inventory?.quantity_reserved ?? 0),
          ),
        };
      });

      const movementsShaped = (movements || []).map((movement) => ({
        ...movement,
        sku: movement.variant?.sku || null,
        product_name: movement.variant?.product?.name || null,
      }));

      return res.status(200).json({ variants: rows, movements: movementsShaped });
    }

    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'inventory');
      if (!ctx) return;

      const { variant_id, delta, reason } = req.body || {};
      const variantId = Number(variant_id);
      const quantity = Number(delta);
      if (!Number.isInteger(variantId)) return badRequest(res, 'Variante requise.');
      if (!Number.isInteger(quantity) || quantity === 0)
        return badRequest(res, 'Le mouvement doit être un entier non nul.');

      let updated = null;
      for (let attempt = 0; attempt < 3 && !updated; attempt += 1) {
        const { data: inventory } = await supabase
          .from('inventory')
          .select('*')
          .eq('variant_id', variantId)
          .maybeSingle();
        if (!inventory) return res.status(404).json({ error: 'Inventaire introuvable.' });
        const next = inventory.quantity_on_hand + quantity;
        if (next < 0) return badRequest(res, 'Le stock physique ne peut pas devenir négatif.');
        const { data, error } = await supabase
          .from('inventory')
          .update({ quantity_on_hand: next, updated_at: new Date().toISOString() })
          .eq('id', inventory.id)
          .eq('quantity_on_hand', inventory.quantity_on_hand)
          .select('*')
          .maybeSingle();
        if (error) throw error;
        if (data) updated = data;
      }
      if (!updated) return res.status(409).json({ error: 'Conflit de stock, réessayez.' });

      await supabase.from('stock_movements').insert({
        variant_id: variantId,
        delta: quantity,
        reason: String(reason || 'adjustment').slice(0, 40),
        admin_id: ctx.admin.id,
        note: 'Ajustement manuel',
      });

      await audit(ctx, req, 'inventory.adjust', 'inventory', variantId, { delta: quantity });
      return res.status(200).json({
        inventory: {
          variant_id: variantId,
          quantity_on_hand: updated.quantity_on_hand,
          quantity_reserved: updated.quantity_reserved,
          available: Math.max(0, updated.quantity_on_hand - updated.quantity_reserved),
        },
      });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

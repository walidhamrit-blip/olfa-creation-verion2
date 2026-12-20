import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';

const SKU_RE = /^[A-Z0-9][A-Z0-9-]{2,39}$/;

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    const id = Number((req.query || {}).id || req.body?.id);
    if (!Number.isInteger(id)) return badRequest(res, 'Identifiant de variante requis.');

    if (req.method === 'PUT') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;

      const { data: existing, error: findError } = await supabase
        .from('product_variants')
        .select('*, product:products(id, name, slug), prices:prices(*)')
        .eq('id', id)
        .maybeSingle();
      if (findError) throw findError;
      if (!existing) return res.status(404).json({ error: 'Variante introuvable.' });

      const body = req.body || {};
      const patch = {};
      if (body.sku !== undefined) {
        const sku = String(body.sku).trim().toUpperCase();
        if (!SKU_RE.test(sku)) return badRequest(res, 'Référence (SKU) invalide.');
        patch.sku = sku;
      }
      if (body.attributes !== undefined) {
        const attributes = {};
        ['dimensions', 'material', 'color', 'finish'].forEach((key) => {
          const value = String(body.attributes?.[key] ?? '').trim();
          if (value) attributes[key] = value.slice(0, 80);
        });
        patch.attributes = attributes;
      }
      if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);

      if (Object.keys(patch).length > 0) {
        const { error } = await supabase
          .from('product_variants')
          .update(patch)
          .eq('id', id);
        if (error) {
          if (/duplicate key|unique constraint/i.test(error.message))
            return res.status(409).json({ error: 'Cette référence (SKU) existe déjà.' });
          throw error;
        }
      }

      if (body.price_minor !== undefined) {
        const price = Number(body.price_minor);
        if (!Number.isInteger(price) || price <= 0)
          return badRequest(res, 'Le prix doit être un entier positif en centimes.');
        const priceRow = (existing.prices || [])[0];
        if (priceRow) {
          const { error } = await supabase
            .from('prices')
            .update({ amount_minor: price })
            .eq('id', priceRow.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('prices').insert({
            variant_id: id,
            currency: 'EUR',
            amount_minor: price,
            is_default: true,
          });
          if (error) throw error;
        }
      }

      await audit(ctx, req, 'variant.update', 'product_variants', id, {
        product: existing.product?.slug,
        fields: Object.keys(body),
      });

      const { data: fresh } = await supabase
        .from('product_variants')
        .select('*, prices:prices(*), inventory:inventory(*)')
        .eq('id', id)
        .single();
      const price = (fresh?.prices || [])[0];
      const inventory = (fresh?.inventory || [])[0];
      return res.status(200).json({
        variant: {
          id,
          sku: fresh?.sku,
          attributes: fresh?.attributes || {},
          price_minor: price?.amount_minor ?? null,
          currency: 'EUR',
          quantity_on_hand: inventory?.quantity_on_hand ?? 0,
          quantity_reserved: inventory?.quantity_reserved ?? 0,
          available: Math.max(
            0,
            (inventory?.quantity_on_hand ?? 0) - (inventory?.quantity_reserved ?? 0),
          ),
          is_active: fresh?.is_active,
        },
      });
    }

    if (req.method === 'DELETE') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;
      const { data, error } = await supabase
        .from('product_variants')
        .update({ is_active: false })
        .eq('id', id)
        .select('id, sku')
        .single();
      if (error) throw error;
      await audit(ctx, req, 'variant.archive', 'product_variants', id, { sku: data.sku });
      return res.status(200).json({ ok: true, archived: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

import supabase from './db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from './_shared/auth.js';

const SKU_RE = /^[A-Z0-9][A-Z0-9-]{2,39}$/;

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;

      const body = req.body || {};
      const productId = Number(body.product_id);
      const sku = String(body.sku || '').trim().toUpperCase();
      const priceMinor = Number(body.price_minor);
      const quantity = Number(body.quantity ?? 0);

      if (!Number.isInteger(productId)) return badRequest(res, 'Produit requis.');
      if (!SKU_RE.test(sku)) return badRequest(res, 'Référence (SKU) invalide.');
      if (!Number.isInteger(priceMinor) || priceMinor <= 0)
        return badRequest(res, 'Le prix doit être un entier positif en centimes.');
      if (!Number.isInteger(quantity) || quantity < 0)
        return badRequest(res, 'La quantité doit être un entier positif ou nul.');

      const attributes = {};
      ['dimensions', 'material', 'color', 'finish'].forEach((key) => {
        const value = String(body.attributes?.[key] ?? '').trim();
        if (value) attributes[key] = value.slice(0, 80);
      });

      const { data: product } = await supabase
        .from('products')
        .select('id, name, slug')
        .eq('id', productId)
        .maybeSingle();
      if (!product) return res.status(404).json({ error: 'Produit introuvable.' });

      const { data: count } = await supabase
        .from('product_variants')
        .select('id', { count: 'exact', head: true })
        .eq('product_id', productId);

      const { data: variant, error: variantError } = await supabase
        .from('product_variants')
        .insert({
          product_id: productId,
          sku,
          attributes,
          is_active: true,
          position: count || 0,
        })
        .select('*')
        .single();
      if (variantError) {
        if (/duplicate key|unique constraint/i.test(variantError.message))
          return res.status(409).json({ error: 'Cette référence (SKU) existe déjà.' });
        throw variantError;
      }

      const { error: priceError } = await supabase.from('prices').insert({
        variant_id: variant.id,
        currency: 'EUR',
        amount_minor: priceMinor,
        is_default: true,
      });
      if (priceError) {
        await supabase.from('product_variants').delete().eq('id', variant.id);
        throw priceError;
      }

      const { error: inventoryError } = await supabase.from('inventory').insert({
        variant_id: variant.id,
        quantity_on_hand: quantity,
        quantity_reserved: 0,
      });
      if (inventoryError) {
        await supabase.from('prices').delete().eq('variant_id', variant.id);
        await supabase.from('product_variants').delete().eq('id', variant.id);
        throw inventoryError;
      }

      if (quantity !== 0) {
        await supabase.from('stock_movements').insert({
          variant_id: variant.id,
          delta: quantity,
          reason: 'initial',
          admin_id: ctx.admin.id,
          note: `Stock initial — ${product.name}`,
        });
      }

      await audit(ctx, req, 'variant.create', 'product_variants', variant.id, {
        product: product.slug,
        sku,
        price_minor: priceMinor,
        quantity,
      });

      return res.status(201).json({
        variant: {
          id: variant.id,
          sku: variant.sku,
          attributes,
          price_minor: priceMinor,
          currency: 'EUR',
          quantity_on_hand: quantity,
          quantity_reserved: 0,
          available: quantity,
          is_active: true,
        },
      });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

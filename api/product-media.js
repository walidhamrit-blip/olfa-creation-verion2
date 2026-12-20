import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;

      const productId = Number(req.body?.product_id);
      const mediaId = Number(req.body?.media_id);
      if (!Number.isInteger(productId) || !Number.isInteger(mediaId))
        return badRequest(res, 'Produit et média requis.');

      const { data: product } = await supabase
        .from('products')
        .select('id')
        .eq('id', productId)
        .maybeSingle();
      if (!product) return res.status(404).json({ error: 'Produit introuvable.' });

      const { data: media } = await supabase
        .from('media')
        .select('id')
        .eq('id', mediaId)
        .maybeSingle();
      if (!media) return res.status(404).json({ error: 'Média introuvable.' });

      const { data: existing } = await supabase
        .from('product_media')
        .select('id')
        .eq('product_id', productId)
        .eq('media_id', mediaId)
        .maybeSingle();
      if (existing) return res.status(409).json({ error: 'Ce média est déjà associé au produit.' });

      const { data: count } = await supabase
        .from('product_media')
        .select('id', { count: 'exact', head: true })
        .eq('product_id', productId);

      if (req.body?.is_primary) {
        await supabase
          .from('product_media')
          .update({ is_primary: false })
          .eq('product_id', productId);
      }

      const { data, error } = await supabase
        .from('product_media')
        .insert({
          product_id: productId,
          media_id: mediaId,
          position: count || 0,
          is_primary: Boolean(req.body?.is_primary) || !count,
        })
        .select('*')
        .single();
      if (error) throw error;

      await audit(ctx, req, 'product_media.create', 'product_media', data.id, { productId, mediaId });
      return res.status(201).json({ product_media: data });
    }

    if (req.method === 'DELETE') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;
      const id = Number(req.body?.id);
      if (!Number.isInteger(id)) return badRequest(res, 'Identifiant requis.');
      const { error } = await supabase.from('product_media').delete().eq('id', id);
      if (error) throw error;
      await audit(ctx, req, 'product_media.delete', 'product_media', id, {});
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'PATCH') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;
      const id = Number(req.body?.id);
      if (!Number.isInteger(id)) return badRequest(res, 'Identifiant requis.');
      const { data: row } = await supabase
        .from('product_media')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (!row) return res.status(404).json({ error: 'Association introuvable.' });
      await supabase
        .from('product_media')
        .update({ is_primary: false })
        .eq('product_id', row.product_id);
      const { error } = await supabase
        .from('product_media')
        .update({ is_primary: true })
        .eq('id', id);
      if (error) throw error;
      await audit(ctx, req, 'product_media.primary', 'product_media', id, { productId: row.product_id });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

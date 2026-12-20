import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    const id = Number((req.query || {}).id);
    if (!Number.isInteger(id)) return badRequest(res, 'Identifiant de collection requis.');

    if (req.method === 'PUT') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'collections');
      if (!ctx) return;
      const body = req.body || {};
      const patch = {};
      if (body.name !== undefined) {
        const name = String(body.name).trim();
        if (name.length < 2) return badRequest(res, 'Nom invalide.');
        patch.name = name;
      }
      if (body.slug !== undefined) {
        const slug = String(body.slug).trim();
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return badRequest(res, 'Slug invalide.');
        patch.slug = slug;
      }
      if (body.tagline !== undefined) patch.tagline = String(body.tagline).trim() || null;
      if (body.description !== undefined) patch.description = String(body.description).trim() || null;
      if (body.image_url !== undefined) patch.image_url = String(body.image_url).trim() || null;
      if (body.position !== undefined) patch.position = Number(body.position) || 0;
      if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);

      const { data, error } = await supabase
        .from('collections')
        .update(patch)
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        if (/duplicate key|unique constraint/i.test(error.message))
          return res.status(409).json({ error: 'Ce slug de collection existe déjà.' });
        throw error;
      }

      if (Array.isArray(body.product_ids)) {
        const productIds = body.product_ids.map(Number).filter(Number.isInteger);
        await supabase.from('collection_products').delete().eq('collection_id', id);
        if (productIds.length) {
          await supabase
            .from('collection_products')
            .insert(productIds.map((productId, index) => ({ collection_id: id, product_id: productId, position: index })));
        }
      }

      await audit(ctx, req, 'collection.update', 'collections', id, { fields: Object.keys(patch) });
      return res.status(200).json({ collection: data });
    }

    if (req.method === 'DELETE') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'collections');
      if (!ctx) return;
      const { error } = await supabase
        .from('collections')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
      await audit(ctx, req, 'collection.archive', 'collections', id, {});
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    const id = Number((req.query || {}).id);
    if (!Number.isInteger(id)) return badRequest(res, 'Identifiant de catégorie requis.');

    if (req.method === 'PUT') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'categories');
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
      if (body.description !== undefined) patch.description = String(body.description).trim() || null;
      if (body.image_url !== undefined) patch.image_url = String(body.image_url).trim() || null;
      if (body.position !== undefined) patch.position = Number(body.position) || 0;
      if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);

      const { data, error } = await supabase
        .from('categories')
        .update(patch)
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        if (/duplicate key|unique constraint/i.test(error.message))
          return res.status(409).json({ error: 'Ce slug de catégorie existe déjà.' });
        throw error;
      }
      await audit(ctx, req, 'category.update', 'categories', id, { fields: Object.keys(patch) });
      return res.status(200).json({ category: data });
    }

    if (req.method === 'DELETE') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'categories');
      if (!ctx) return;
      const { error } = await supabase
        .from('categories')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
      await audit(ctx, req, 'category.archive', 'categories', id, {});
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

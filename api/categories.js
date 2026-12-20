import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('categories')
        .select('id, slug, name, description, image_url, position, is_active')
        .eq('is_active', true)
        .order('position', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'categories');
      if (!ctx) return;
      const body = req.body || {};
      const name = String(body.name || '').trim();
      const slug = String(body.slug || '').trim();
      if (name.length < 2) return badRequest(res, 'Nom de catégorie requis.');
      if (!SLUG_RE.test(slug)) return badRequest(res, 'Slug invalide.');

      const { data, error } = await supabase
        .from('categories')
        .insert({
          name,
          slug,
          description: String(body.description || '').trim() || null,
          image_url: String(body.image_url || '').trim() || null,
          position: Number(body.position) || 0,
          is_active: true,
        })
        .select('*')
        .single();
      if (error) {
        if (/duplicate key|unique constraint/i.test(error.message))
          return res.status(409).json({ error: 'Ce slug de catégorie existe déjà.' });
        throw error;
      }
      await audit(ctx, req, 'category.create', 'categories', data.id, { slug });
      return res.status(201).json({ category: data });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

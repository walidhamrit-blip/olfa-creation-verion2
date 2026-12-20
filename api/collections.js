import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const [{ data, error }, { data: links, error: linksError }] = await Promise.all([
        supabase
          .from('collections')
          .select('id, slug, name, tagline, description, image_url, position, is_active')
          .eq('is_active', true)
          .order('position', { ascending: true }),
        supabase.from('collection_products').select('collection_id, product_id'),
      ]);
      if (error) throw error;
      if (linksError) throw linksError;
      const withProducts = (data || []).map((collection) => ({
        ...collection,
        product_ids: (links || [])
          .filter((link) => link.collection_id === collection.id)
          .map((link) => link.product_id),
      }));
      return res.status(200).json(withProducts);
    }

    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'collections');
      if (!ctx) return;
      const body = req.body || {};
      const name = String(body.name || '').trim();
      const slug = String(body.slug || '').trim();
      if (name.length < 2) return badRequest(res, 'Nom de collection requis.');
      if (!SLUG_RE.test(slug)) return badRequest(res, 'Slug invalide.');

      const { data, error } = await supabase
        .from('collections')
        .insert({
          name,
          slug,
          tagline: String(body.tagline || '').trim() || null,
          description: String(body.description || '').trim() || null,
          image_url: String(body.image_url || '').trim() || null,
          position: Number(body.position) || 0,
          is_active: true,
        })
        .select('*')
        .single();
      if (error) {
        if (/duplicate key|unique constraint/i.test(error.message))
          return res.status(409).json({ error: 'Ce slug de collection existe déjà.' });
        throw error;
      }

      const productIds = Array.isArray(body.product_ids) ? body.product_ids.map(Number).filter(Number.isInteger) : [];
      if (productIds.length) {
        await supabase
          .from('collection_products')
          .insert(productIds.map((productId, index) => ({ collection_id: data.id, product_id: productId, position: index })));
      }

      await audit(ctx, req, 'collection.create', 'collections', data.id, { slug });
      return res.status(201).json({ collection: data });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';
import { shapeProduct } from '../products.js';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SKU_RE = /^[A-Z0-9][A-Z0-9-]{2,39}$/;

const PRODUCT_SELECT = `*,
  category:categories(id, slug, name),
  images:product_media(id, position, is_primary, media:media(id, url, alt)),
  variants:product_variants(id, sku, is_active, position, attributes,
    prices:prices(id, amount_minor, currency, is_default),
    inventory:inventory(id, quantity_on_hand, quantity_reserved))`;

export async function hasPublishableVariant(productId) {
  const { data, error } = await supabase
    .from('product_variants')
    .select('id, is_active, prices:prices(amount_minor)')
    .eq('product_id', productId);
  if (error) throw error;
  return (data || []).some(
    (variant) => variant.is_active && (variant.prices || []).some((p) => p.amount_minor > 0),
  );
}

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  const slug = (req.query || {}).slug;

  try {
    if (req.method === 'GET') {
      const adminView = (req.query || {}).admin === '1' || Boolean((req.query || {}).id);
      if (adminView) {
        const ctx = await requireAdmin(req, res, 'products');
        if (!ctx) return;
      }
      let query = supabase.from('products').select(PRODUCT_SELECT);
      if ((req.query || {}).id) query = query.eq('id', Number((req.query || {}).id));
      else query = query.eq('slug', slug);
      if (!adminView) query = query.eq('is_active', true).is('archived_at', null);
      const { data, error } = await query.maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: 'Produit introuvable.' });

      const shaped = shapeProduct(data, true);
      const { data: links } = await supabase
        .from('collection_products')
        .select('collection:collections(slug)')
        .eq('product_id', data.id);
      shaped.collection_slugs = (links || [])
        .map((l) => l.collection?.slug)
        .filter(Boolean);
      return res.status(200).json(shaped);
    }

    if (req.method === 'PUT') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;
      const id = Number((req.query || {}).id || req.body?.id);
      if (!Number.isInteger(id)) return badRequest(res, 'Identifiant de produit requis.');

      const { data: existing, error: findError } = await supabase
        .from('products')
        .select('id, slug, sku_base')
        .eq('id', id)
        .maybeSingle();
      if (findError) throw findError;
      if (!existing) return res.status(404).json({ error: 'Produit introuvable.' });

      const body = req.body || {};
      const patch = {};
      if (body.name !== undefined) {
        const name = String(body.name).trim();
        if (name.length < 2 || name.length > 120) return badRequest(res, 'Nom invalide.');
        patch.name = name;
      }
      if (body.slug !== undefined) {
        const slug = String(body.slug).trim();
        if (!SLUG_RE.test(slug)) return badRequest(res, 'Slug invalide.');
        patch.slug = slug;
      }
      if (body.sku_base !== undefined) {
        const sku = String(body.sku_base).trim().toUpperCase();
        if (!SKU_RE.test(sku)) return badRequest(res, 'Référence de base invalide.');
        patch.sku_base = sku;
      }
      if (body.subtitle !== undefined) patch.subtitle = String(body.subtitle).trim() || null;
      if (body.description !== undefined) patch.description = String(body.description).trim() || null;
      if (body.care_instructions !== undefined)
        patch.care_instructions = String(body.care_instructions).trim() || null;
      if (body.category_id !== undefined) {
        if (!Number.isInteger(Number(body.category_id))) return badRequest(res, 'Catégorie invalide.');
        patch.category_id = Number(body.category_id);
      }
      if (body.is_featured !== undefined) patch.is_featured = Boolean(body.is_featured);
      if (body.is_made_to_order !== undefined) patch.is_made_to_order = Boolean(body.is_made_to_order);
      if (body.lead_time_days !== undefined)
        patch.lead_time_days = Math.max(0, Math.min(365, Number(body.lead_time_days) || 0));

      if (body.is_active !== undefined) {
        if (Boolean(body.is_active)) {
          const publishable = await hasPublishableVariant(id);
          if (!publishable)
            return badRequest(
              res,
              'Un produit ne peut être publié sans variante active et prix exploitable.',
            );
        }
        patch.is_active = Boolean(body.is_active);
      }

      const { data, error } = await supabase
        .from('products')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        if (/duplicate key|unique constraint/i.test(error.message))
          return res.status(409).json({ error: 'Ce slug ou cette référence existe déjà.' });
        throw error;
      }

      await audit(ctx, req, 'product.update', 'products', id, { fields: Object.keys(patch) });
      return res.status(200).json({ product: data });
    }

    if (req.method === 'DELETE') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;
      const id = Number((req.query || {}).id || req.body?.id);
      if (!Number.isInteger(id)) return badRequest(res, 'Identifiant de produit requis.');

      // Archivage privilégié : la pièce reste dans l'historique des commandes.
      const { data, error } = await supabase
        .from('products')
        .update({ is_active: false, archived_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('id, name, slug')
        .single();
      if (error) throw error;
      await audit(ctx, req, 'product.archive', 'products', id, { name: data.name, slug: data.slug });
      return res.status(200).json({ ok: true, archived: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

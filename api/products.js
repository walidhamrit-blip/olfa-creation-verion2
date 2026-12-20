import supabase from './db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from './_shared/auth.js';

const PRODUCT_SELECT = `*,
  category:categories(id, slug, name),
  images:product_media(id, position, is_primary, media:media(id, url, alt)),
  variants:product_variants(id, sku, is_active, position, attributes,
    prices:prices(id, amount_minor, currency, is_default),
    inventory:inventory(id, quantity_on_hand, quantity_reserved))`;

export function shapeProduct(product, detailed = false) {
  const variants = (product.variants || [])
    .filter((v) => v.is_active)
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .map((v) => {
      const price = (v.prices || []).find((p) => p.is_default) || (v.prices || [])[0];
      const inventory = (v.inventory || [])[0];
      const onHand = inventory?.quantity_on_hand ?? 0;
      const reserved = inventory?.quantity_reserved ?? 0;
      return {
        id: v.id,
        sku: v.sku,
        attributes: v.attributes || {},
        price_minor: price?.amount_minor ?? null,
        currency: price?.currency || 'EUR',
        quantity_on_hand: onHand,
        quantity_reserved: reserved,
        available: Math.max(0, onHand - reserved),
        is_active: v.is_active,
        position: v.position || 0,
      };
    })
    .filter((v) => v.price_minor !== null && v.price_minor !== undefined);

  const images = (product.images || [])
    .slice()
    .sort(
      (a, b) =>
        Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) || (a.position || 0) - (b.position || 0),
    )
    .map((row) => ({
      id: row.media?.id ?? row.id,
      product_media_id: row.id,
      url: row.media?.url || null,
      alt: row.media?.alt || '',
      is_primary: Boolean(row.is_primary),
      position: row.position || 0,
    }))
    .filter((img) => img.url);

  const prices = variants.map((v) => v.price_minor);
  const available = product.is_made_to_order
    ? null
    : variants.reduce((sum, v) => sum + v.available, 0);

  const shaped = {
    id: product.id,
    slug: product.slug,
    sku_base: product.sku_base || null,
    name: product.name,
    subtitle: product.subtitle,
    description: product.description,
    category_id: product.category_id,
    category_slug: product.category?.slug || null,
    category_name: product.category?.name || null,
    is_active: product.is_active,
    archived_at: product.archived_at || null,
    is_featured: product.is_featured,
    is_made_to_order: product.is_made_to_order,
    lead_time_days: product.lead_time_days || 0,
    care_instructions: product.care_instructions,
    demo: product.demo,
    created_at: product.created_at,
    price_minor: prices.length ? Math.min(...prices) : null,
    currency: 'EUR',
    image_url: images[0]?.url || null,
    images,
    available,
  };

  if (detailed) shaped.variants = variants;
  return shaped;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SKU_RE = /^[A-Z0-9][A-Z0-9-]{2,39}$/;

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      const category = url.searchParams.get('category') || '';
      const collection = url.searchParams.get('collection') || '';
      const sort = url.searchParams.get('sort') || 'featured';
      const featuredOnly = url.searchParams.get('featured') === '1';
      const adminList = url.searchParams.get('admin') === '1';
      const limit = Math.min(parseInt(url.searchParams.get('limit') || '100', 10) || 100, 200);

      if (adminList) {
        const ctx = await requireAdmin(req, res, 'products');
        if (!ctx) return;
      }

      let query = supabase.from('products').select(PRODUCT_SELECT);
      if (!adminList) {
        query = query.eq('is_active', true).is('archived_at', null);
      }

      if (collection) {
        const { data: col } = await supabase
          .from('collections')
          .select('id')
          .eq('slug', collection)
          .maybeSingle();
        if (!col) return res.status(200).json([]);
        const { data: links } = await supabase
          .from('collection_products')
          .select('product_id')
          .eq('collection_id', col.id);
        const ids = (links || []).map((l) => l.product_id);
        if (!ids.length) return res.status(200).json([]);
        query = query.in('id', ids);
      }

      const { data, error } = await query.order('created_at', { ascending: false }).limit(limit);
      if (error) throw error;

      let list = (data || []).map((p) => shapeProduct(p, adminList));

      if (q) {
        list = list.filter((p) =>
          [p.name, p.subtitle, p.description, p.category_name]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(q)),
        );
      }
      if (category) list = list.filter((p) => p.category_slug === category);
      if (featuredOnly) list = list.filter((p) => p.is_featured);

      if (sort === 'price_asc') list.sort((a, b) => (a.price_minor ?? 0) - (b.price_minor ?? 0));
      else if (sort === 'price_desc') list.sort((a, b) => (b.price_minor ?? 0) - (a.price_minor ?? 0));
      else if (sort === 'featured')
        list.sort(
          (a, b) => Number(b.is_featured) - Number(a.is_featured) || b.created_at.localeCompare(a.created_at),
        );

      // Les pièces prêtes (en stock) sont présentées avant les pièces sur commande
      // ou épuisées, en conservant l'ordre demandé à l'intérieur de chaque groupe.
      if (!adminList) {
        const ready = list.filter((p) => !p.is_made_to_order && (p.available ?? 0) > 0);
        const later = list.filter((p) => p.is_made_to_order || (p.available ?? 0) <= 0);
        list = [...ready, ...later];
      }
      return res.status(200).json(list);
    }

    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'products');
      if (!ctx) return;
      const body = req.body || {};
      const name = String(body.name || '').trim();
      const slug = String(body.slug || '').trim();
      const skuBase = String(body.sku_base || '').trim().toUpperCase();
      const categoryId = Number(body.category_id);

      if (name.length < 2 || name.length > 120) return badRequest(res, 'Le nom doit contenir entre 2 et 120 caractères.');
      if (!SLUG_RE.test(slug)) return badRequest(res, 'Slug invalide (lettres minuscules, chiffres, tirets).');
      if (!SKU_RE.test(skuBase)) return badRequest(res, 'Référence de base invalide (3 à 40 caractères alphanumériques).');
      if (!Number.isInteger(categoryId)) return badRequest(res, 'Catégorie requise.');

      const { data: category } = await supabase
        .from('categories')
        .select('id')
        .eq('id', categoryId)
        .maybeSingle();
      if (!category) return badRequest(res, 'Catégorie introuvable.');

      const { data, error } = await supabase
        .from('products')
        .insert({
          name,
          slug,
          sku_base: skuBase,
          subtitle: String(body.subtitle || '').trim() || null,
          description: String(body.description || '').trim() || null,
          category_id: categoryId,
          is_featured: Boolean(body.is_featured),
          is_made_to_order: Boolean(body.is_made_to_order),
          lead_time_days: Math.max(0, Math.min(365, Number(body.lead_time_days) || 0)),
          care_instructions: String(body.care_instructions || '').trim() || null,
          is_active: false,
          demo: true,
        })
        .select('*')
        .single();
      if (error) {
        if (/duplicate key|unique constraint/i.test(error.message))
          return res.status(409).json({ error: 'Ce slug ou cette référence existe déjà.' });
        throw error;
      }

      await audit(ctx, req, 'product.create', 'products', data.id, { slug, name });
      return res.status(201).json({ product: data });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

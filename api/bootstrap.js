import supabase from './db-client.js';
import { allow } from './_shared/auth.js';

const DEFAULTS = {
  shop_name: 'Olfa Creation',
  tagline: 'Maroquinerie artisanale',
  currency: 'EUR',
  contact_email: '',
  contact_phone: '',
  address_line1: '',
  address_city: 'Suisse',
  address_country: 'Suisse',
  instagram_url: '',
  announcement: '',
  demo_mode: true,
  google_signup: true,
  shipping_flat_minor: 1200,
  free_shipping_minor: 15000,
  made_to_order_note: 'Délai annoncé avant commande.',
  care_note: 'Entretien et conseils fournis avec chaque pièce.',
  about_text: '',
};

export async function loadSettings() {
  const { data, error } = await supabase.from('app_settings').select('setting_key, setting_value');
  if (error) throw error;
  const map = {};
  (data || []).forEach((row) => {
    map[row.setting_key] = row.setting_value;
  });
  const out = { ...DEFAULTS };
  Object.keys(DEFAULTS).forEach((key) => {
    if (map[key] !== undefined && map[key] !== null) out[key] = map[key];
  });
  out.demo_mode = String(out.demo_mode) === 'true';
  out.shipping_flat_minor = Number(out.shipping_flat_minor) || 0;
  out.free_shipping_minor = Number(out.free_shipping_minor) || 0;
  return out;
}

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée.' });

    const [settings, categories, collections] = await Promise.all([
      loadSettings(),
      supabase
        .from('categories')
        .select('id, slug, name, description, image_url, position, is_active')
        .eq('is_active', true)
        .order('position', { ascending: true }),
      supabase
        .from('collections')
        .select('id, slug, name, tagline, description, image_url, position, is_active')
        .eq('is_active', true)
        .order('position', { ascending: true }),
    ]);

    if (categories.error) throw categories.error;
    if (collections.error) throw collections.error;

    return res.status(200).json({
      settings,
      categories: categories.data || [],
      collections: collections.data || [],
    });
  } catch (err) {
    console.error('[bootstrap]', err);
    return res.status(500).json({ error: err.message || 'Erreur serveur.' });
  }
}

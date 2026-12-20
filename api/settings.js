import supabase from './db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from './_shared/auth.js';
import { loadSettings } from './bootstrap.js';

const EDITABLE = [
  'shop_name',
  'tagline',
  'currency',
  'contact_email',
  'contact_phone',
  'address_line1',
  'address_city',
  'address_country',
  'instagram_url',
  'announcement',
  'demo_mode',
  'google_signup',
  'shipping_flat_minor',
  'free_shipping_minor',
  'made_to_order_note',
  'care_note',
  'about_text',
];

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const settings = await loadSettings();
      return res.status(200).json({ settings });
    }

    if (req.method === 'PUT') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'settings');
      if (!ctx) return;

      const incoming = req.body?.settings;
      if (!incoming || typeof incoming !== 'object')
        return badRequest(res, 'Paramètres manquants.');

      const rows = [];
      for (const key of EDITABLE) {
        if (!(key in incoming)) continue;
        let value = incoming[key];
        if (key === 'currency') {
          if (value !== 'EUR') return badRequest(res, 'La devise de la boutique est EUR.');
        }
        if (key === 'shipping_flat_minor' || key === 'free_shipping_minor') {
          value = Number(value);
          if (!Number.isInteger(value) || value < 0)
            return badRequest(res, 'Les montants doivent être des entiers positifs en centimes.');
        }
        if (key === 'contact_email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)))
          return badRequest(res, 'Adresse e-mail de contact invalide.');
        if (typeof value === 'string') value = value.slice(0, 4000);
        rows.push({ setting_key: key, setting_value: String(value) });
      }

      if (rows.length) {
        const { error } = await supabase
          .from('app_settings')
          .upsert(rows, { onConflict: 'setting_key' });
        if (error) throw error;
      }

      await audit(ctx, req, 'settings.update', 'app_settings', null, {
        keys: rows.map((r) => r.setting_key),
      });
      const settings = await loadSettings();
      return res.status(200).json({ settings });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

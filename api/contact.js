import supabase from './db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from './_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'POST') {
      const body = req.body || {};
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const message = String(body.message || '').trim();

      if (name.length < 2) return badRequest(res, 'Votre nom est requis.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return badRequest(res, 'Adresse e-mail invalide.');
      if (message.length < 10) return badRequest(res, 'Votre message est trop court.');
      if (body.consent !== true) return badRequest(res, 'Le consentement est requis.');

      const { data, error } = await supabase
        .from('contact_messages')
        .insert({
          name,
          email,
          subject: String(body.subject || '').trim().slice(0, 160) || null,
          message: message.slice(0, 5000),
          consent: true,
        })
        .select('id, created_at')
        .single();
      if (error) throw error;
      return res.status(201).json({ ok: true, id: data.id });
    }

    if (req.method === 'GET') {
      const ctx = await requireAdmin(req, res, 'messages');
      if (!ctx) return;
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'PATCH') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'messages');
      if (!ctx) return;
      const id = Number(req.body?.id);
      if (!Number.isInteger(id)) return badRequest(res, 'Identifiant de message requis.');
      const { error } = await supabase
        .from('contact_messages')
        .update({ handled: Boolean(req.body?.handled) })
        .eq('id', id);
      if (error) throw error;
      await audit(ctx, req, 'message.update', 'contact_messages', id, { handled: Boolean(req.body?.handled) });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

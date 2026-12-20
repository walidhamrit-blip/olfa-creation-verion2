import supabase from './db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from './_shared/auth.js';

const BUCKET = 'olfa-media';
const MAX_BYTES = 4 * 1024 * 1024;

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const ctx = await requireAdmin(req, res, 'media');
      if (!ctx) return;
      const { data, error } = await supabase
        .from('media')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'media');
      if (!ctx) return;

      const { fileName, fileBase64, contentType, alt } = req.body || {};
      if (!fileBase64 || typeof fileBase64 !== 'string')
        return badRequest(res, 'Fichier manquant.');
      if (!String(contentType || '').startsWith('image/'))
        return badRequest(res, 'Seules les images sont acceptées.');

      const buffer = Buffer.from(fileBase64, 'base64');
      if (!buffer.length) return badRequest(res, 'Fichier vide.');
      if (buffer.length > MAX_BYTES)
        return badRequest(res, 'Image trop lourde (4 Mo maximum).');

      const safeName = String(fileName || 'image.jpg')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9._-]/g, '-')
        .toLowerCase();
      const path = `media/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, buffer, { contentType, upsert: false });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const { data, error } = await supabase
        .from('media')
        .insert({
          url: urlData.publicUrl,
          alt: String(alt || safeName).slice(0, 160),
          kind: 'image',
          filename: safeName,
        })
        .select('*')
        .single();
      if (error) throw error;

      await audit(ctx, req, 'media.upload', 'media', data.id, { filename: safeName, bytes: buffer.length });
      return res.status(201).json({ media: data });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

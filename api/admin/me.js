import { allow, requireAdmin, publicAdmin, sendError } from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée.' });
    const ctx = await requireAdmin(req, res);
    if (!ctx) return;
    return res.status(200).json({ admin: publicAdmin(ctx.admin) });
  } catch (err) {
    return sendError(res, err);
  }
}

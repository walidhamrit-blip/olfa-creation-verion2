import supabase from '../db-client.js';
import {
  allow,
  assertCsrf,
  audit,
  getAdminContext,
  hashToken,
  parseCookies,
  SESSION_COOKIE,
  sendError,
} from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
    if (!assertCsrf(req, res)) return;

    const ctx = await getAdminContext(req);
    if (ctx) {
      await supabase.from('sessions').delete().eq('id', ctx.sessionId);
      await audit(ctx, req, 'auth.logout', 'admins', ctx.admin.id, {});
    }

    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${
        process.env.NODE_ENV === 'production' ? '; Secure' : ''
      }`,
    );
    return res.status(200).json({ ok: true });
  } catch (err) {
    return sendError(res, err);
  }
}

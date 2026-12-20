import supabase from '../db-client.js';
import {
  allow,
  assertCsrf,
  audit,
  badRequest,
  clientIp,
  createSession,
  publicAdmin,
  sendError,
} from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
    if (!assertCsrf(req, res)) return;

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || password.length < 6) return badRequest(res, 'Identifiants requis.');

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      await supabase.from('login_attempts').insert({
        email,
        success: false,
        ip: clientIp(req),
      });
      return res.status(401).json({ error: 'Identifiants incorrects.' });
    }

    const { data: admin, error: adminError } = await supabase
      .from('admins')
      .select('*, role:roles(*)')
      .eq('email', email)
      .maybeSingle();
    if (adminError) throw adminError;

    if (!admin || admin.is_active === false) {
      await supabase.from('login_attempts').insert({
        email,
        success: false,
        ip: clientIp(req),
      });
      return res.status(403).json({ error: 'Compte administrateur non autorisé.' });
    }

    const token = await createSession(admin, req, res);
    await supabase.from('login_attempts').insert({ email, success: true, ip: clientIp(req) });
    await audit({ admin }, req, 'auth.login', 'admins', admin.id, { email });

    return res.status(200).json({ admin: publicAdmin(admin), token });
  } catch (err) {
    return sendError(res, err);
  }
}

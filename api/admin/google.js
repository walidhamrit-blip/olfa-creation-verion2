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

    const token =
      String(req.body?.access_token || '') ||
      String(req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return badRequest(res, 'Jeton Google manquant.');

    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user?.email) {
      await supabase.from('login_attempts').insert({
        email: '',
        success: false,
        ip: clientIp(req),
      });
      return res.status(401).json({ error: 'Session Google invalide.' });
    }

    const email = userData.user.email.toLowerCase();
    let { data: admin, error: adminError } = await supabase
      .from('admins')
      .select('*, role:roles(*)')
      .eq('email', email)
      .maybeSingle();
    if (adminError) throw adminError;

    if (!admin) {
      const { data: setting } = await supabase
        .from('app_settings')
        .select('setting_value')
        .eq('setting_key', 'google_signup')
        .maybeSingle();
      const signupAllowed = String(setting?.setting_value) === 'true';
      if (!signupAllowed) {
        return res.status(403).json({ error: 'Compte administrateur non autorisé.' });
      }
      const { data: role } = await supabase
        .from('roles')
        .select('id')
        .eq('key', 'editor')
        .maybeSingle();
      const { data: created, error: createError } = await supabase
        .from('admins')
        .insert({
          email,
          full_name:
            userData.user.user_metadata?.full_name ||
            userData.user.user_metadata?.name ||
            email.split('@')[0],
          role_id: role?.id ?? null,
          is_active: true,
        })
        .select('*, role:roles(*)')
        .single();
      if (createError) throw createError;
      admin = created;
      await audit({ admin: created }, req, 'admin.google_provision', 'admins', created.id, { email });
    }

    if (admin.is_active === false) {
      return res.status(403).json({ error: 'Compte administrateur non autorisé.' });
    }

    const sessionToken = await createSession(admin, req, res);
    await supabase.from('login_attempts').insert({ email, success: true, ip: clientIp(req) });
    await audit({ admin }, req, 'auth.login_google', 'admins', admin.id, { email });

    return res.status(200).json({ admin: publicAdmin(admin), token: sessionToken });
  } catch (err) {
    return sendError(res, err);
  }
}

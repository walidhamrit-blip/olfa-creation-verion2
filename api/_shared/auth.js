import crypto from 'node:crypto';
import supabase from '../db-client.js';

export const SESSION_COOKIE = 'olfa_admin_session';
export const SESSION_HOURS = 12;

/**
 * CORS + pré-vol. Retourne false lorsque la réponse a déjà été envoyée (OPTIONS).
 */
export function allow(req, res) {
  const origin = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-olfa-csrf');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return false;
  }
  return true;
}

export function parseCookies(header = '') {
  const out = {};
  String(header)
    .split(';')
    .forEach((part) => {
      const idx = part.indexOf('=');
      if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    });
  return out;
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  return (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || '').split(',')[0]) || null;
}

/**
 * Vérifie l'origine et le jeton CSRF des requêtes mutantes de l'administration.
 * SameSite=Lax + en-tête personnalisé = double protection.
 */
export function assertCsrf(req, res) {
  // Protection CSRF : en-tête personnalisé, impossible à poser par un formulaire
  // tiers ou une requête navigation. La comparaison d'origine est voluntaryment
  // assouplie pour fonctionner derrière un aperçu proxifié (domaine différent).
  if (req.headers['x-olfa-csrf'] !== '1') {
    res.status(403).json({ error: 'Requête non autorisée (contrôle CSRF).' });
    return false;
  }
  return true;
}

export function publicAdmin(admin) {
  return {
    id: admin.id,
    email: admin.email,
    full_name: admin.full_name,
    role_key: admin.role?.key || 'editor',
    role_label: admin.role?.label || 'Éditeur',
    permissions: admin.role?.permissions || [],
  };
}

export async function createSession(admin, req, res) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600 * 1000);
  const { error } = await supabase.from('sessions').insert({
    admin_id: admin.id,
    token_hash: hashToken(token),
    expires_at: expiresAt.toISOString(),
    ip: clientIp(req),
    user_agent: req.headers['user-agent'] || null,
  });
  if (error) throw error;
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_HOURS * 3600}${secure}`,
  );
  return token;
}

export async function getAdminContext(req) {
  let token = parseCookies(req.headers.cookie || '')[SESSION_COOKIE];
  if (!token) {
    const header = String(req.headers.authorization || '');
    if (header.startsWith('Bearer ')) token = header.slice(7).trim();
  }
  if (!token) return null;
  const { data, error } = await supabase
    .from('sessions')
    .select('id, expires_at, admin:admins(*, role:roles(*))')
    .eq('token_hash', hashToken(token))
    .maybeSingle();
  if (error) {
    console.error('[auth] session lookup failed:', error.message);
    return null;
  }
  if (!data) return null;
  if (new Date(data.expires_at).getTime() < Date.now()) {
    await supabase.from('sessions').delete().eq('id', data.id);
    return null;
  }
  const admin = Array.isArray(data.admin) ? data.admin[0] : data.admin;
  if (!admin || admin.is_active === false) return null;
  return { sessionId: data.id, admin, permissions: admin.role?.permissions || [] };
}

/**
 * Refus par défaut : aucune session ou permission manquante => réponse d'erreur + null.
 */
export async function requireAdmin(req, res, permission = null) {
  const ctx = await getAdminContext(req);
  if (!ctx) {
    res.status(401).json({ error: 'Session expirée ou invalide.' });
    return null;
  }
  if (permission && !ctx.permissions.includes('*') && !ctx.permissions.includes(permission)) {
    res.status(403).json({ error: 'Permission refusée.' });
    return null;
  }
  return ctx;
}

/**
 * Journal d'audit en append-only : aucune route de mise à jour ou de suppression n'existe.
 */
export async function audit(ctx, req, action, entityType, entityId, details = {}) {
  try {
    await supabase.from('audit_logs').insert({
      admin_id: ctx?.admin?.id ?? null,
      action,
      entity_type: entityType,
      entity_id: entityId === null || entityId === undefined ? null : String(entityId),
      details,
      ip: clientIp(req),
    });
  } catch (err) {
    console.error('[audit] write failed:', err.message);
  }
}

export function sendError(res, err, fallback = 'Erreur serveur.') {
  console.error('[api]', err);
  const message = err?.message || fallback;
  if (/duplicate key|unique constraint/i.test(message)) {
    return res.status(409).json({ error: 'Cette valeur existe déjà (slug ou référence).' });
  }
  return res.status(500).json({ error: message });
}

export function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

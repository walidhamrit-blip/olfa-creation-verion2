import supabase from '../db-client.js';
import { allow, requireAdmin, sendError } from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée.' });
    const ctx = await requireAdmin(req, res, 'audit');
    if (!ctx) return;

    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const action = url.searchParams.get('action') || '';
    let logQuery = supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (action) logQuery = logQuery.eq('action', action);

    const [logResult, adminResult] = await Promise.all([
      logQuery,
      supabase.from('admins').select('id, full_name, email'),
    ]);
    if (logResult.error) throw logResult.error;
    if (adminResult.error) throw adminResult.error;

    const adminById = new Map((adminResult.data || []).map((admin) => [admin.id, admin]));
    const logs = (logResult.data || []).map((log) => ({
      ...log,
      admin: adminById.get(log.admin_id) || null,
    }));
    return res.status(200).json(logs);
  } catch (err) {
    return sendError(res, err);
  }
}

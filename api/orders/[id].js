import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';
import { releaseReservations } from '../orders.js';

const TRANSITIONS = {
  pending: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    const id = Number((req.query || {}).id);
    if (!Number.isInteger(id)) return badRequest(res, 'Identifiant de commande requis.');

    if (req.method === 'GET') {
      const ctx = await requireAdmin(req, res, 'orders');
      if (!ctx) return;
      const { data, error } = await supabase
        .from('orders')
        .select('*, customer:customers(*), items:order_items(*)')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: 'Commande introuvable.' });
      return res.status(200).json(data);
    }

    if (req.method === 'PATCH') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'orders');
      if (!ctx) return;
      const { status } = req.body || {};
      if (!status || !['pending', 'paid', 'shipped', 'delivered', 'cancelled'].includes(status))
        return badRequest(res, 'Statut invalide.');

      const { data: order, error: findError } = await supabase
        .from('orders')
        .select('id, number, status')
        .eq('id', id)
        .maybeSingle();
      if (findError) throw findError;
      if (!order) return res.status(404).json({ error: 'Commande introuvable.' });

      if (!(TRANSITIONS[order.status] || []).includes(status))
        return badRequest(res, `Transition de statut interdite : ${order.status} → ${status}.`);

      const { error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;

      if (status === 'cancelled') {
        await releaseReservations(id);
      }

      await audit(ctx, req, 'order.status', 'orders', id, { from: order.status, to: status, number: order.number });
      return res.status(200).json({ ok: true, status });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

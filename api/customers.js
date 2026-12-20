import supabase from './db-client.js';
import { allow, requireAdmin, sendError } from './_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée.' });
    const ctx = await requireAdmin(req, res, 'customers');
    if (!ctx) return;

    const [customerResult, orderResult] = await Promise.all([
      supabase.from('customers').select('*').order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select('id, number, status, total_minor, created_at, customer_id')
        .order('created_at', { ascending: false }),
    ]);
    if (customerResult.error) throw customerResult.error;
    if (orderResult.error) throw orderResult.error;

    const byCustomer = new Map();
    (orderResult.data || []).forEach((order) => {
      const list = byCustomer.get(order.customer_id) || [];
      list.push(order);
      byCustomer.set(order.customer_id, list);
    });

    const customers = (customerResult.data || []).map((customer) => ({
      ...customer,
      orders: byCustomer.get(customer.id) || [],
    }));
    return res.status(200).json(customers);
  } catch (err) {
    return sendError(res, err);
  }
}

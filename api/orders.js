import supabase from './db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from './_shared/auth.js';
import { loadSettings } from './bootstrap.js';

export async function releaseReservations(orderId) {
  const { data: items } = await supabase
    .from('order_items')
    .select('variant_id, quantity, product_snapshot')
    .eq('order_id', orderId);
  for (const item of items || []) {
    if (item.product_snapshot?.is_made_to_order) continue;
    const { data: inventory } = await supabase
      .from('inventory')
      .select('*')
      .eq('variant_id', item.variant_id)
      .maybeSingle();
    if (!inventory) continue;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const nextReserved = Math.max(0, inventory.quantity_reserved - item.quantity);
      const { data: updated } = await supabase
        .from('inventory')
        .update({ quantity_reserved: nextReserved, updated_at: new Date().toISOString() })
        .eq('id', inventory.id)
        .eq('quantity_reserved', inventory.quantity_reserved)
        .select('id')
        .maybeSingle();
      if (updated) {
        await supabase.from('stock_movements').insert({
          variant_id: item.variant_id,
          delta: item.quantity,
          reason: 'release',
          order_id: orderId,
          note: 'Libération de réservation — commande annulée',
        });
        break;
      }
      const { data: fresh } = await supabase
        .from('inventory')
        .select('*')
        .eq('id', inventory.id)
        .maybeSingle();
      if (!fresh) break;
      inventory.quantity_reserved = fresh.quantity_reserved;
    }
  }
}

async function releaseLines(lines) {
  for (const line of lines) {
    const { data: inventory } = await supabase
      .from('inventory')
      .select('*')
      .eq('variant_id', line.variant_id)
      .maybeSingle();
    if (!inventory) continue;
    await supabase
      .from('inventory')
      .update({
        quantity_reserved: Math.max(0, inventory.quantity_reserved - line.quantity),
        updated_at: new Date().toISOString(),
      })
      .eq('id', inventory.id);
    await supabase.from('stock_movements').insert({
      variant_id: line.variant_id,
      delta: line.quantity,
      reason: 'release',
      note: 'Libération — échec de commande',
    });
  }
}

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const ctx = await requireAdmin(req, res, 'orders');
      if (!ctx) return;
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const status = url.searchParams.get('status') || '';
      let query = supabase
        .from('orders')
        .select('*, customer:customers(id, first_name, last_name, email), items:order_items(*)')
        .order('created_at', { ascending: false })
        .limit(200);
      if (status) query = query.eq('status', status);
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { items, customer } = req.body || {};
      if (!Array.isArray(items) || items.length === 0)
        return badRequest(res, 'La commande ne contient aucun article.');
      if (items.length > 20) return badRequest(res, 'Trop d\'articles dans la commande.');

      const email = String(customer?.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return badRequest(res, 'Adresse e-mail invalide.');
      for (const field of ['first_name', 'last_name', 'address', 'city', 'postal_code']) {
        if (!String(customer?.[field] || '').trim())
          return badRequest(res, `Le champ « ${field} » est requis.`);
      }
      for (const item of items) {
        if (!Number.isInteger(item?.variant_id) || !Number.isInteger(item?.quantity))
          return badRequest(res, 'Articles de commande invalides.');
        if (item.quantity < 1 || item.quantity > 10)
          return badRequest(res, 'La quantité doit être comprise entre 1 et 10.');
      }

      const ids = [...new Set(items.map((i) => i.variant_id))];
      const { data: variants, error: variantError } = await supabase
        .from('product_variants')
        .select(
          `*, product:products(id, name, slug, subtitle, description, is_active, is_made_to_order, archived_at, category:categories(name)),
           prices:prices(amount_minor, currency, is_default),
           inventory:inventory(id, quantity_on_hand, quantity_reserved)`,
        )
        .in('id', ids);
      if (variantError) throw variantError;

      const byId = new Map((variants || []).map((v) => [v.id, v]));
      const lines = [];
      const reservedLines = [];

      for (const item of items) {
        const variant = byId.get(item.variant_id);
        if (!variant) return badRequest(res, 'Une variante commandée n\'existe plus.');
        if (!variant.is_active || !variant.product?.is_active || variant.product?.archived_at)
          return badRequest(res, 'Une pièce commandée n\'est plus disponible.');
        const price =
          (variant.prices || []).find((p) => p.is_default) || (variant.prices || [])[0];
        if (!price || !Number.isInteger(price.amount_minor) || price.amount_minor <= 0)
          return badRequest(res, 'Prix indisponible pour une variante.');

        const madeToOrder = Boolean(variant.product?.is_made_to_order);
        if (!madeToOrder) {
          const inventory = (variant.inventory || [])[0];
          if (!inventory) return res.status(409).json({ error: 'Stock indisponible.' });
          let reserved = false;
          for (let attempt = 0; attempt < 3 && !reserved; attempt += 1) {
            const { data: current } = await supabase
              .from('inventory')
              .select('*')
              .eq('id', inventory.id)
              .maybeSingle();
            if (!current) break;
            const available = current.quantity_on_hand - current.quantity_reserved;
            if (available < item.quantity) {
              return res
                .status(409)
                .json({ error: `Stock insuffisant pour ${variant.product.name}.` });
            }
            const { data: updated } = await supabase
              .from('inventory')
              .update({
                quantity_reserved: current.quantity_reserved + item.quantity,
                updated_at: new Date().toISOString(),
              })
              .eq('id', current.id)
              .eq('quantity_reserved', current.quantity_reserved)
              .select('id')
              .maybeSingle();
            if (updated) {
              reserved = true;
              await supabase.from('stock_movements').insert({
                variant_id: variant.id,
                delta: -item.quantity,
                reason: 'reservation',
                note: `Réservation — ${variant.product.name}`,
              });
              reservedLines.push({ variant_id: variant.id, quantity: item.quantity });
            }
          }
          if (!reserved) return res.status(409).json({ error: 'Conflit de stock, réessayez.' });
        }

        lines.push({
          variant,
          quantity: item.quantity,
          unitPrice: price.amount_minor,
          madeToOrder,
        });
      }

      let order = null;
      try {
        const settings = await loadSettings();
        const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
        const shipping =
          settings.free_shipping_minor > 0 && subtotal >= settings.free_shipping_minor
            ? 0
            : settings.shipping_flat_minor;
        const total = subtotal + shipping;

        let customerId = null;
        const { data: existingCustomer } = await supabase
          .from('customers')
          .select('id')
          .eq('email', email)
          .maybeSingle();
        if (existingCustomer) customerId = existingCustomer.id;
        else {
          const { data: created, error: customerError } = await supabase
            .from('customers')
            .insert({
              email,
              first_name: String(customer.first_name).trim(),
              last_name: String(customer.last_name).trim(),
              phone: String(customer.phone || '').trim() || null,
            })
            .select('id')
            .single();
          if (customerError) throw customerError;
          customerId = created.id;
        }

        const { count } = await supabase
          .from('orders')
          .select('id', { count: 'exact', head: true });
        let number = '';
        for (let attempt = 0; attempt < 4; attempt += 1) {
          number = `OC-${new Date().getFullYear()}-${String((count || 0) + 1 + attempt).padStart(4, '0')}`;
          const { data, error } = await supabase
            .from('orders')
            .insert({
              number,
              customer_id: customerId,
              status: 'pending',
              currency: 'EUR',
              subtotal_minor: subtotal,
              shipping_minor: shipping,
              total_minor: total,
              email,
              note: String(customer.note || '').trim() || null,
              shipping_address: {
                first_name: String(customer.first_name).trim(),
                last_name: String(customer.last_name).trim(),
                address: String(customer.address).trim(),
                city: String(customer.city).trim(),
                postal_code: String(customer.postal_code).trim(),
                country: String(customer.country || 'Suisse').trim(),
                phone: String(customer.phone || '').trim(),
              },
            })
            .select('*')
            .single();
          if (error) {
            if (/duplicate key|unique constraint/i.test(error.message)) continue;
            throw error;
          }
          order = data;
          break;
        }
        if (!order) {
          return res.status(500).json({ error: 'Impossible d\'enregistrer la commande.' });
        }

        const { error: itemsError } = await supabase.from('order_items').insert(
          lines.map((line) => ({
            order_id: order.id,
            product_id: line.variant.product.id,
            variant_id: line.variant.id,
            product_name: line.variant.product.name,
            variant_sku: line.variant.sku,
            attributes: line.variant.attributes || {},
            unit_price_minor: line.unitPrice,
            quantity: line.quantity,
            line_total_minor: line.unitPrice * line.quantity,
            product_snapshot: {
              name: line.variant.product.name,
              slug: line.variant.product.slug,
              subtitle: line.variant.product.subtitle,
              description: line.variant.product.description,
              category_name: line.variant.product.category?.name || null,
              is_made_to_order: line.madeToOrder,
            },
          })),
        );
        if (itemsError) {
          await supabase.from('orders').delete().eq('id', order.id);
          await releaseReservations(order.id);
          throw itemsError;
        }


      } catch (err) {
        await releaseLines(reservedLines);
        throw err;
      }

      return res.status(201).json({
        order: {
          id: order.id,
          number: order.number,
          status: order.status,
          currency: order.currency,
          subtotal_minor: order.subtotal_minor,
          shipping_minor: order.shipping_minor,
          total_minor: order.total_minor,
          email: order.email,
        },
      });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}

import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split('\n')
    .filter((line) => line.includes('='))
    .map((line) => {
      const idx = line.indexOf('=');
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim().replace(/^["']|["']$/g, '')];
    }),
);

process.env.NEXT_PUBLIC_SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
process.env.SUPABASE_SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const { default: bootstrap } = await import('../api/bootstrap.js');
const { default: products } = await import('../api/products.js');
const { default: productDetail } = await import('../api/products/[slug].js');
const { default: orders } = await import('../api/orders.js');
const { default: orderDetail } = await import('../api/orders/[id].js');
const { default: login } = await import('../api/admin/login.js');
const { default: me } = await import('../api/admin/me.js');
const { default: inventory } = await import('../api/inventory.js');

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(key, value) {
      this.headers[key.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    end() {
      return this;
    },
  };
}

async function call(handler, { method = 'GET', url = '/', headers = {}, body, query = {} } = {}) {
  const req = { method, url, headers, body, query };
  const res = mockRes();
  await handler(req, res);
  return { status: res.statusCode, body: res.body, headers: res.headers };
}

const results = [];
function check(label, ok, detail = '') {
  results.push({ label, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} · ${label}${detail ? ` — ${detail}` : ''}`);
}

const boot = await call(bootstrap, { url: '/api/bootstrap' });
check('GET /api/bootstrap', boot.status === 200 && boot.body?.settings?.shop_name === 'Olfa Creation');
check('Settings demo_mode', boot.body?.settings?.demo_mode === true);

const list = await call(products, { url: '/api/products?limit=200' });
check('GET /api/products', list.status === 200 && Array.isArray(list.body) && list.body.length >= 8, `${list.body?.length} produits`);
check('Prix en centimes', list.body?.every((p) => Number.isInteger(p.price_minor) && p.price_minor > 0));

const detail = await call(productDetail, { url: '/api/products/bracelet-trefle', query: { slug: 'bracelet-trefle' } });
check('GET /api/products/:slug', detail.status === 200 && detail.body?.variants?.length === 3, `${detail.body?.variants?.length} variantes`);

const loginRes = await call(login, {
  method: 'POST',
  url: '/api/admin/login',
  headers: { origin: 'http://localhost:3000', host: 'localhost:3000', 'x-olfa-csrf': '1' },
  body: { email: 'demo@olfacreation.example', password: 'password123' },
});
check('POST /api/admin/login', loginRes.status === 200 && Boolean(loginRes.body?.admin), loginRes.body?.error || '');
const cookie = String(loginRes.headers['set-cookie'] || '').split(';')[0];
check('Cookie de session HttpOnly', /HttpOnly/i.test(String(loginRes.headers['set-cookie'])));
check('Session persistée en base', Boolean(cookie));

const meRes = await call(me, { url: '/api/admin/me', headers: { cookie } });
check('GET /api/admin/me', meRes.status === 200 && meRes.body?.admin?.role_key === 'owner');

const meUnauthorized = await call(me, { url: '/api/admin/me', headers: {} });
check('Refus sans session (401)', meUnauthorized.status === 401);

const variantBefore = await db
  .from('inventory')
  .select('quantity_on_hand, quantity_reserved')
  .eq('variant_id', 2)
  .maybeSingle();
check('Inventaire initial variante 2', Boolean(variantBefore.data), JSON.stringify(variantBefore.data));

const orderRes = await call(orders, {
  method: 'POST',
  url: '/api/orders',
  body: {
    items: [{ variant_id: 2, quantity: 2 }],
    customer: {
      email: 'test.commande@example.com',
      first_name: 'Test',
      last_name: 'Commande',
      phone: '',
      address: 'Rue de test 1',
      city: 'Genève',
      postal_code: '1200',
      country: 'Suisse',
      note: 'Test automatisé',
    },
  },
});
check('POST /api/orders', orderRes.status === 201 && Boolean(orderRes.body?.order?.number), orderRes.body?.error || '');
const orderId = orderRes.body?.order?.id;

const variantAfter = await db
  .from('inventory')
  .select('quantity_on_hand, quantity_reserved')
  .eq('variant_id', 2)
  .maybeSingle();
check(
  'Réservation atomique',
  variantAfter.data?.quantity_reserved === (variantBefore.data?.quantity_reserved || 0) + 2,
  `réservé ${variantAfter.data?.quantity_reserved}`,
);

const oversell = await call(orders, {
  method: 'POST',
  url: '/api/orders',
  body: {
    items: [{ variant_id: 10, quantity: 5 }],
    customer: {
      email: 'test.commande@example.com',
      first_name: 'Test',
      last_name: 'Commande',
      address: 'Rue de test 1',
      city: 'Genève',
      postal_code: '1200',
    },
  },
});
check('Stock insuffisant refusé (409)', oversell.status === 409, oversell.body?.error || '');

const cancelRes = await call(orderDetail, {
  method: 'PATCH',
  url: `/api/orders/${orderId}`,
  query: { id: String(orderId) },
  headers: { cookie, origin: 'http://localhost:3000', host: 'localhost:3000', 'x-olfa-csrf': '1' },
  body: { status: 'cancelled' },
});
check('PATCH /api/orders/:id (annulation)', cancelRes.status === 200, cancelRes.body?.error || '');

const variantReleased = await db
  .from('inventory')
  .select('quantity_on_hand, quantity_reserved')
  .eq('variant_id', 2)
  .maybeSingle();
check(
  'Libération du stock',
  variantReleased.data?.quantity_reserved === variantBefore.data?.quantity_reserved,
  `réservé ${variantReleased.data?.quantity_reserved}`,
);

const inventoryRes = await call(inventory, { url: '/api/inventory', headers: { cookie } });
check('GET /api/inventory', inventoryRes.status === 200 && Array.isArray(inventoryRes.body?.variants));

// Nettoyage des données de test
if (orderId) {
  await db.from('order_items').delete().eq('order_id', orderId);
  await db.from('orders').delete().eq('id', orderId);
}
await db.from('customers').delete().eq('email', 'test.commande@example.com');
await db
  .from('stock_movements')
  .delete()
  .eq('variant_id', 2)
  .gte('created_at', new Date(Date.now() - 5 * 60 * 1000).toISOString());

console.log(`\n${results.filter((r) => r.ok).length}/${results.length} contrôles réussis.`);
if (results.some((r) => !r.ok)) process.exit(1);

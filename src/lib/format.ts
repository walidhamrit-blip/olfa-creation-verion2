export function formatEUR(minor: number | null | undefined, currency = 'EUR') {
  if (minor === null || minor === undefined || Number.isNaN(minor)) return '—';
  return new Intl.NumberFormat('fr-CH', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(minor / 100);
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('fr-CH', { day: '2-digit', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  );
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('fr-CH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'En attente de paiement',
  paid: 'Paiement confirmé',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

export const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900 ring-amber-200',
  paid: 'bg-sky-100 text-sky-900 ring-sky-200',
  shipped: 'bg-violet-100 text-violet-900 ring-violet-200',
  delivered: 'bg-emerald-100 text-emerald-900 ring-emerald-200',
  cancelled: 'bg-rose-100 text-rose-900 ring-rose-200',
};

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function toMinor(value: string | number) {
  const n = typeof value === 'number' ? value : parseFloat(String(value).replace(',', '.'));
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

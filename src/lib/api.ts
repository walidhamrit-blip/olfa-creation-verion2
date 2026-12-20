export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

type Options = Omit<RequestInit, 'body'> & { body?: unknown; csrf?: boolean };

export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const { body, csrf = false, headers, ...rest } = opts;
  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...((headers as Record<string, string>) || {}),
  };
  if (body !== undefined) finalHeaders['Content-Type'] = 'application/json';
  if (csrf) finalHeaders['x-olfa-csrf'] = '1';
  if (!finalHeaders.Authorization && typeof window !== 'undefined') {
    const token = window.localStorage.getItem('olfa_admin_token');
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    credentials: 'include',
    ...rest,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && String((data as { error: unknown }).error)) ||
      `Erreur ${res.status}`;
    throw new ApiError(message, res.status, data);
  }
  return data as T;
}

export function accessAllowed(request: Request): boolean {
  const devOpen = import.meta.env.ADMIN_DEV_OPEN === 'true' && import.meta.env.DEV;
  if (devOpen) return true;
  return Boolean(request.headers.get('Cf-Access-Jwt-Assertion'));
}

export function workerConfig() {
  const base = (import.meta.env.WORKER_API_URL || 'http://127.0.0.1:8787').replace(/\/$/, '');
  const secret = import.meta.env.ADMIN_API_SECRET || '';
  return { base, secret };
}

export async function proxyToWorker(path: string, init: RequestInit = {}) {
  const { base, secret } = workerConfig();
  if (!secret) {
    return new Response(JSON.stringify({ error: 'ADMIN_API_SECRET is not configured on the admin app.' }), {
      status: 503,
      headers: { 'content-type': 'application/json' },
    });
  }

  const headers = new Headers(init.headers);
  headers.set('X-Admin-Secret', secret);
  if (!headers.has('content-type') && init.body) {
    headers.set('content-type', 'application/json');
  }

  const response = await fetch(`${base}${path}`, { ...init, headers });
  const body = await response.text();
  return new Response(body, {
    status: response.status,
    headers: { 'content-type': response.headers.get('content-type') || 'application/json' },
  });
}

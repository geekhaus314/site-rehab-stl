import type { APIRoute } from 'astro';
import { accessAllowed, proxyToWorker } from '../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!accessAllowed(request)) {
    return new Response(JSON.stringify({ error: 'Cloudflare Access login required.' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });
  }
  const body = await request.text();
  return proxyToWorker('/api/pitch', { method: 'POST', body });
};

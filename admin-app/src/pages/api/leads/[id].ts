import type { APIRoute } from 'astro';
import { accessAllowed, proxyToWorker } from '../../../lib/auth';

export const prerender = false;

export const PATCH: APIRoute = async ({ request, params }) => {
  if (!accessAllowed(request)) {
    return new Response(JSON.stringify({ error: 'Cloudflare Access login required.' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });
  }
  const body = await request.text();
  return proxyToWorker(`/api/leads/${params.id}`, { method: 'PATCH', body });
};

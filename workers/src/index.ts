export interface Env {
  AI: Ai;
  DB?: D1Database;
  ADMIN_TOKEN: string;
  LEADS_KV?: KVNamespace;
}

type Lead = {
  id: string;
  website: string;
  name?: string;
  email: string;
  notes?: string;
  status: string;
  createdAt: string;
  clientFindings?: { label: string; level: string }[];
};

type ContactLead = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  website?: string;
  tier?: string;
  message: string;
  status: string;
  createdAt: string;
};

const TIER_IDS = new Set(["mobile-fix", "speed-seo", "booking-capture", "rebuild-lite"]);

/** In-memory fallback until D1/KV is bound */
const memoryLeads: Lead[] = [];
const memoryContacts: ContactLead[] = [];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', ...cors },
  });
}

function unauthorized() {
  return json({ error: 'Unauthorized' }, 401);
}

function checkAdmin(req: Request, env: Env) {
  const auth = req.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return token && token === env.ADMIN_TOKEN;
}

async function deeperAudit(website: string) {
  const findings: { label: string; level: string }[] = [];
  try {
    const res = await fetch(website, {
      redirect: 'follow',
      headers: { 'user-agent': 'WebRehabSTL-Checkup/1.0' },
    });
    findings.push({
      label: `HTTP ${res.status}`,
      level: res.ok ? 'ok' : 'warn',
    });
    const html = await res.text();
    if (!/<title[^>]*>[^<]+<\/title>/i.test(html)) {
      findings.push({ label: 'Missing or empty title', level: 'bad' });
    }
    if (!/name=["']viewport["']/i.test(html)) {
      findings.push({ label: 'Missing viewport meta', level: 'warn' });
    }
    if (!/application\/ld\+json/i.test(html)) {
      findings.push({ label: 'No JSON-LD structured data detected', level: 'warn' });
    }
    if (!/tel:/i.test(html) && !/<form/i.test(html)) {
      findings.push({ label: 'No obvious click-to-call or form', level: 'bad' });
    }
  } catch {
    findings.push({ label: 'Could not fetch site from edge', level: 'warn' });
  }
  return findings;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }

    const url = new URL(request.url);

    if (request.method === 'POST' && url.pathname === '/api/checkup') {
      const body = await request.json().catch(() => null) as {
        website?: string;
        name?: string;
        email?: string;
        notes?: string;
        clientFindings?: Lead['clientFindings'];
      } | null;

      if (!body?.website || !body?.email) {
        return json({ error: 'website and email required' }, 400);
      }

      const edgeFindings = await deeperAudit(body.website);
      const lead: Lead = {
        id: crypto.randomUUID(),
        website: body.website,
        name: body.name,
        email: body.email,
        notes: body.notes,
        status: 'new',
        createdAt: new Date().toISOString(),
        clientFindings: [...(body.clientFindings || []), ...edgeFindings],
      };

      memoryLeads.unshift(lead);
      // TODO: persist to D1 when bound
      // await env.DB?.prepare('INSERT INTO leads ...').bind(...).run();

      return json({
        ok: true,
        id: lead.id,
        findings: lead.clientFindings,
        message: 'Checkup stored. Report email wiring comes next (Resend).',
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/contact') {
      const body = await request.json().catch(() => null) as {
        name?: string;
        email?: string;
        phone?: string;
        website?: string;
        tier?: string;
        message?: string;
        company_website?: string;
      } | null;

      if (body?.company_website && body.company_website.trim()) {
        return json({ ok: true });
      }

      if (!body?.name?.trim() || !body?.email?.trim() || !body?.message?.trim()) {
        return json({ error: 'name, email, and message required' }, 400);
      }

      if (body.tier && !TIER_IDS.has(body.tier)) {
        return json({ error: 'unknown tier' }, 400);
      }

      const contact: ContactLead = {
        id: crypto.randomUUID(),
        name: body.name.trim(),
        email: body.email.trim(),
        phone: body.phone?.trim() || undefined,
        website: body.website?.trim() || undefined,
        tier: body.tier,
        message: body.message.trim(),
        status: 'new',
        createdAt: new Date().toISOString(),
      };

      memoryContacts.unshift(contact);

      return json({
        ok: true,
        id: contact.id,
        message: 'Contact stored in worker memory. D1 persistence and outbound email are not wired yet.',
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/leads') {
      if (!checkAdmin(request, env)) return unauthorized();
      return json({ leads: memoryLeads, contacts: memoryContacts });
    }

    if (request.method === 'POST' && url.pathname === '/api/pitch') {
      if (!checkAdmin(request, env)) return unauthorized();
      const body = await request.json().catch(() => null) as {
        website?: string;
        findings?: { label: string; level: string }[];
      } | null;

      const website = body?.website || 'the site';
      const bullets = (body?.findings || [])
        .slice(0, 8)
        .map((f) => `- ${f.label}`)
        .join('\n');

      let pitch = `Hi —\n\nI took a quick look at ${website}. A few things stood out:\n${bullets || '- (basic pass only)'}\n\nIf useful, I can send a plain-English report and a fixed-scope option to fix what is costing you calls. No retainer required.\n\n— Jake\nWeb Rehab STL\n(636) 448-3574`;

      try {
        if (env.AI) {
          const result = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
            messages: [
              {
                role: 'system',
                content:
                  'You write short, plain, non-hype sales follow-up emails for a St. Louis website repair studio called Web Rehab STL. No jargon. No fake metrics. Under 160 words.',
              },
              {
                role: 'user',
                content: `Write a follow-up email about ${website}. Findings:\n${bullets || 'general checkup'}`,
              },
            ],
          });
          const text = (result as { response?: string }).response;
          if (text) pitch = text.trim();
        }
      } catch {
        // keep template pitch
      }

      return json({ pitch });
    }

    if (url.pathname === '/api/health') {
      return json({ ok: true, service: 'webrehabstl-api' });
    }

    return json({ error: 'Not found' }, 404);
  },
};

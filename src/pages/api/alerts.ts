import type { APIRoute } from 'astro';
import { validate } from '../../lib/alerts';

// "Avísenme" sign-ups: validated here, then added as a row to the ranch's private Google Sheet
// through its Apps Script web app (ALERTS_WEBHOOK_URL, see scripts/avisenme.gs).
// Without that variable, or if Google fails, it answers 503 and the form offers WhatsApp instead.
export const prerender = false;

const hits = new Map<string, number[]>();
const limited = (ip: string, now = Date.now()) => {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.set(ip, [...recent, now]);
  return recent.length >= 5;
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const body = await request.json().catch(() => null);
  // Bots fill the hidden "website" field; pretend it worked.
  if (body && typeof body === 'object' && (body as Record<string, unknown>).website) return Response.json({ ok: true });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'unknown';
  if (limited(ip)) return Response.json({ ok: false, error: 'busy' }, { status: 429 });
  const v = validate(body);
  if (!v.ok) return Response.json(v, { status: 400 });

  const hook = process.env.ALERTS_WEBHOOK_URL;
  if (!hook) return Response.json({ ok: false, error: 'offline' }, { status: 503 });
  const { name, phone, breeds, interest, lang, page } = v.value;
  try {
    const res = await fetch(hook, {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ name, phone, breeds: breeds.join(', ') || 'todas', interest, lang, page }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  } catch (err) {
    console.error('alerts webhook:', String(err));
    return Response.json({ ok: false, error: 'offline' }, { status: 503 });
  }
  return Response.json({ ok: true });
};

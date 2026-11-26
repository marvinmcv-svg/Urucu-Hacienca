import type { APIRoute } from 'astro';
import { getContent } from '../../lib/content';
import { ics } from '../../lib/auction';

// /remates/<slug>.ics: "Add to calendar" for Apple Calendar, Outlook and most phones (reminder one day before).
export const prerender = false;

export const GET: APIRoute = async ({ params, site }) => {
  const { events } = await getContent();
  const e = events.find((x) => x.kind === 'auction' && x.slug === params.slug);
  if (!e) return new Response('Not found', { status: 404 });
  const url = new URL(`/es/remates/${e.slug}/`, site).href;
  return new Response(ics(e, url, `${e.venue} · Haciendas Urucú`), {
    headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': `attachment; filename="${e.slug}.ics"` },
  });
};

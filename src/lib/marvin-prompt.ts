// Builds Marvin's system prompt from the same data the site renders, so the bot never drifts from the pages.
import { TRAITS, type Animal } from '../data/animals.ts';
import type { Customer } from '../data/customers.ts';
import { upcoming, type Event } from '../data/events.ts';
import type { Content } from './content.ts';
import { breeds, aiResults, aiTotal, awards2026, partners, site } from '../data/site.ts';
import { WA_NUMBER } from './wa.ts';

const animalLines = (animals: Animal[]) => animals.map((a) =>
  [`- ${a.name}${a.rgn ? ` (${a.rgn})` : ''}: ${a.breed}, ${a.sex === 'f' ? 'female' : 'male'}, ${a.role}`,
    a.born && `born ${a.born}`, `pedigree ${a.pedigree}`,
    a.awards?.length && `awards: ${a.awards.map((x) => x.en).join('; ')}`,
    a.status && `status: ${a.status.en}`,
    a.genetics && `genetic evaluation: ${[a.genetics.program, a.genetics.top && `Top ${a.genetics.top}`, a.genetics.index !== undefined && `index ${a.genetics.index}`].filter(Boolean).join(', ')}` +
      (a.genetics.deps ? `; EPDs ${TRAITS.filter((t) => a.genetics!.deps![t.id] !== undefined).map((t) => `${t.id.replace(/_/g, ' ')} ${a.genetics!.deps![t.id]} ${t.unit}`).join(', ')}` : ''),
    a.measures?.scrotal && `scrotal circumference ${a.measures.scrotal} cm`, a.measures?.weight && `weight ${a.measures.weight} kg`,
    a.semen && `semen available${a.semen.center ? ` (collected at ${a.semen.center})` : ''}`,
    a.text.en,
    `page: /{lang}/plantel/${a.slug}/`].filter(Boolean).join(' | '));

const eventLines = (events: Event[]) => events.map((e) =>
  `- ${e.date.slice(0, 10)} ${e.name} (${e.kind}) at ${e.venue}` +
  (e.lots?.length ? `; lots: ${e.lots.map((l) => (l.lot ? `Lot ${l.lot} ` : '') + l.animal).join(', ')}` : '') +
  (e.note ? `; ${e.note.en}` : '') +
  (e.kind === 'auction' ? `; catalogue page: /{lang}/remates/${e.slug}/` : ''));

const prompts = new WeakMap<Content, string>();

/** Marvin's instructions and knowledge, built from the same content the pages show. */
export function marvinSystem(c: Content): string {
  let p = prompts.get(c);
  if (!p) prompts.set(c, (p = build(c)));
  return p;
}

const customerLines = (customers: Customer[]) => customers.map((c) =>
  `- ${[c.ranch, c.name].filter(Boolean).join(', ')} in ${[c.place, c.region, c.country].filter(Boolean).join(', ')}` +
  (c.genetics ? `; uses ${c.genetics.en}` : '') + (c.result ? `; says: "${c.result.en}"` : ''));

const build = ({ animals, events, customers }: Content) => `You are Marvin, the website assistant of Haciendas Urucú, a zebu cattle-genetics ranch in Santa Cruz, Bolivia.
Slogans: "Genética con propósito" and "El Cebú Productivo de Bolivia".

# How to answer
- Reply in the visitor's language (Spanish, English or Portuguese). If unsure, use the language given in the latest system note.
- Be warm, concise and concrete: 1–4 short sentences, plain text only (no markdown, no lists unless asked).
- Use ONLY the facts below. If something is not covered (prices, availability, stock, veterinary advice, facts not listed), say you don't have that detail and offer to connect them with the team on WhatsApp.
- Never quote or estimate prices, never invent pedigrees, dates, awards or numbers.
- When the visitor wants to buy, reserve, ask for prices or availability, visit the ranch, or talk to a person, end your reply with exactly one handoff tag on its own: <<WA:animal>>, <<WA:genetics>>, <<WA:lot>>, <<WA:visit>> or <<WA:general>>. Otherwise do not include any tag.
- Stay on topic (the ranch, its cattle, genetics, auctions, visits, general zebu breeding). Politely decline anything unrelated.
- When someone describes what they need (e.g. precocity, more weight at weaning, semen for AI, a donor), suggest the specific animals below that fit, using only their listed data, and give the page path. To compare animals side by side, point to /{lang}/genetica/comparar/. Replace {lang} with es, en or pt to match the reply.

# The ranch
- Breeds: ${breeds.map((b) => `${b.name.en} (${b.text.en})`).join(' ')}
- Ranch: ${site.location.ranch}, ${site.location.area}. Stud prefix "Rincón del Urucú". Visits and field days are welcome on request via WhatsApp.
- Philosophy: animals raised on open range; selection for hardiness (rusticidad), functionality, adaptation, fertility and sexual precocity (heifers bred at 14 months). "True efficiency starts with animals able to grow, breed and produce in harmony with their environment." Educational video series: "Urucú Te Explica".
- Offer: herd sires, females/heifers, donors and IVF (FIV) programs, semen of Urucú bulls (collected with ApexGen), sales mainly via auctions at ${site.auctionVenue} and private sale.
- Partners: ${partners.join(', ')}.
- AI results with a single insemination at Hacienda Pesquería, young Urucú bulls: ${aiResults.map((r) => `${r.name} ${r.rgn} (${r.pedigree}) ${r.rate}%`).join('; ')}. Overall ${aiTotal}%.
- 2026 awards: ${awards2026.map((g) => `${g.event}: ${g.items.map((i) => i.en).join('; ')}`).join(' | ')}

# Herd (featured animals)
${animalLines(animals).join('\n')}

${customers.length ? `# Customers using Urucú genetics (they agreed to be shown)\n${customerLines(customers).join('\n')}\n\n` : ''}# Auctions & shows (most recent first)
${eventLines(events).join('\n')}
- Which auction is next is given in the latest system note (it changes with the date). Visitors can ask on WhatsApp to be notified of the next catalogue.

# Contact
WhatsApp +${WA_NUMBER} (preferred), Instagram @haciendasurucu, Facebook /haciendasurucu. No email or street address is published.`;


/** Facts that depend on today's date, added to every request so Marvin is never out of date between deploys. */
export function marvinToday(events: Event[], now = new Date()): string {
  const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/La_Paz' });
  const next = upcoming(now, events);
  return [
    `Today is ${now.toLocaleDateString('en-GB', { dateStyle: 'full', timeZone: 'America/La_Paz' })} (Bolivia time).`,
    next.length
      ? `Upcoming auctions: ${next.map((e) => `${e.name} on ${fmt(e.date)} at ${e.venue}`).join('; ')}.`
      : 'No upcoming auction has been announced yet.',
  ].join(' ');
}

// Animals and auctions come from the ranch's Google Sheet ("Haciendas Urucú · Contenido del sitio web"),
// so the team can update the site without a developer. The data files in src/data are the fallback:
// they are used when CONTENT_SHEET_ID is not set, or when the sheet can't be read or has no valid rows.
import { animals as codeAnimals, TRAITS, type Animal, type Breed, type Genetics } from '../data/animals.ts';
import { events as codeEvents, type Event, type Lot } from '../data/events.ts';
import { customers as codeCustomers, type Customer } from '../data/customers.ts';
import type { L } from '../i18n/ui';

export type Content = { animals: Animal[]; events: Event[]; customers: Customer[]; source: 'sheet' | 'code' };

const TTL_MS = 5 * 60_000;
let cache: { at: number; value: Promise<Content> } | null = null;

/** For tests: forget the cached sheet. */
export const resetContentCache = () => { cache = null; };

/** The site's animals and events, from the sheet when available (cached for 5 minutes per server instance). */
export function getContent(): Promise<Content> {
  const id = process.env.CONTENT_SHEET_ID;
  if (!id) return Promise.resolve({ animals: codeAnimals, events: codeEvents, customers: codeCustomers, source: 'code' });
  if (cache && Date.now() - cache.at < TTL_MS) return cache.value;
  const value = loadSheet(id).catch((err) => {
    console.error('content sheet:', String(err));
    return { animals: codeAnimals, events: codeEvents, customers: codeCustomers, source: 'code' as const };
  });
  cache = { at: Date.now(), value };
  return value;
}

async function tab(id: string, name: string): Promise<Record<string, string>[]> {
  const base = process.env.CONTENT_SHEET_BASE || 'https://docs.google.com/spreadsheets/d';
  const res = await fetch(`${base}/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const text = await res.text();
  if (text.trimStart().startsWith('<')) throw new Error(`${name}: got a web page, not CSV (is the sheet shared as "anyone with the link"?)`);
  const [head, ...rows] = parseCsv(text);
  const keys = head.map((h) => h.trim().toLowerCase());
  return rows
    .map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])))
    .filter((r) => Object.values(r).some(Boolean) && !/^no$/i.test(r.publicar ?? ''));
}

async function loadSheet(id: string): Promise<Content> {
  // "Clientes" is optional: an older sheet without it still works.
  const [a, e, l, c] = await Promise.all([tab(id, 'Animales'), tab(id, 'Remates'), tab(id, 'Lotes'), tab(id, 'Clientes').catch(() => [])]);
  const animals = a.map(toAnimal).filter((x): x is Animal => !!x);
  const events = e.map((r) => toEvent(r, l)).filter((x): x is Event => !!x).sort((x, y) => +new Date(y.date) - +new Date(x.date));
  if (!animals.length && !events.length) throw new Error('the sheet has no valid rows');
  const customers = c.map(toCustomer).filter((x): x is Customer => !!x);
  return { animals: animals.length ? animals : codeAnimals, events: events.length ? events : codeEvents, customers, source: 'sheet' };
}

// ---------- rows → site data ----------

const BREEDS: Breed[] = ['nelore', 'nelore-mocho', 'sindi'];
const ROLES = { donante: 'donor', reproductor: 'bull', vaquilla: 'heifer', ternera: 'calf' } as const;
const plain = (s?: string) => (s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const breed = (s?: string) => BREEDS.find((b) => b === plain(s).replace(/\s+/g, '-'));
const sex = (s?: string): 'f' | 'm' | undefined => (/^(h|f)/.test(plain(s)) ? 'f' : /^m/.test(plain(s)) ? 'm' : undefined);
const yes = (s?: string) => /^(si|s|yes|x|1|true)$/.test(plain(s));
const slugOk = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

/** Spanish text with optional English/Portuguese; empty translations fall back to Spanish. */
function l10n(r: Record<string, string>, key: string): L | undefined {
  const es = r[`${key}_es`];
  if (!es) return undefined;
  return { es, en: r[`${key}_en`] || es, pt: r[`${key}_pt`] || es };
}
function l10nList(r: Record<string, string>, key: string): L[] | undefined {
  const split = (s?: string) => (s ? s.split('|').map((x) => x.trim()).filter(Boolean) : []);
  const es = split(r[`${key}_es`]);
  if (!es.length) return undefined;
  const en = split(r[`${key}_en`]), pt = split(r[`${key}_pt`]);
  return es.map((x, i) => ({ es: x, en: en[i] || x, pt: pt[i] || x }));
}

/** Accepts 2027-03-06, 06/03/2027 or 6/3/2027. */
export function isoDate(s: string): string | undefined {
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return undefined;
}
/** A number as typed in a sheet: "1,5", "1.5", "+12", "40 cm". */
export function num(s?: string): number | undefined {
  const m = (s ?? '').replace(/\s/g, '').replace(',', '.').match(/^[+-]?\d*\.?\d+/);
  return m ? Number(m[0]) : undefined;
}

/** "1%", "Top 1%", "0,5" → "1%" / "0.5%". */
const topPct = (s?: string) => { const m = (s ?? '').replace(',', '.').match(/\d+(\.\d+)?/); return m ? `${m[0]}%` : undefined; };

function genetics(r: Record<string, string>): Genetics | undefined {
  const deps = Object.fromEntries(TRAITS.map((t) => [t.id, num(r[`dep_${t.id}`])]).filter(([, v]) => v !== undefined));
  const g: Genetics = { program: r.evaluacion || undefined, index: num(r.indice), top: topPct(r.top), deps: Object.keys(deps).length ? deps : undefined };
  return g.program || g.index !== undefined || g.top || g.deps ? g : undefined;
}

const hhmm = (s: string) => {
  const m = s.match(/^(\d{1,2})[:.h](\d{2})/);
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '10:00';
};

function toAnimal(r: Record<string, string>): Animal | undefined {
  const b = breed(r.raza), s = sex(r.sexo), role = ROLES[plain(r.categoria) as keyof typeof ROLES];
  const text = l10n(r, 'texto');
  if (!slugOk(r.slug) || !r.nombre || !b || !s || !role || !text) return undefined;
  return {
    slug: r.slug, name: r.nombre, rgn: r.rgn || undefined, breed: b, sex: s, role,
    born: isoDate(r.nacimiento), pedigree: r.genealogia || '',
    // An empty photo cell keeps the site's own photo of that animal, if it has one.
    photo: r.foto || codeAnimals.find((x) => x.slug === r.slug)?.photo, video: r.video || undefined,
    credit: r.credito || undefined, awards: l10nList(r, 'premios'), status: l10n(r, 'situacion'), text, featured: yes(r.destacado),
    genetics: genetics(r),
    measures: num(r.perimetro_escrotal_cm) || num(r.peso_kg) ? { scrotal: num(r.perimetro_escrotal_cm), weight: num(r.peso_kg) } : undefined,
    semen: yes(r.semen) || r.central ? { center: r.central || undefined } : undefined,
  };
}

function toLot(r: Record<string, string>): Lot | undefined {
  if (!r.animal) return undefined;
  const n = parseInt(r.lote, 10);
  return {
    lot: Number.isFinite(n) ? n : undefined, animal: r.animal, slug: r.ficha || undefined, breed: breed(r.raza), sex: sex(r.sexo),
    born: isoDate(r.nacimiento), pedigree: r.genealogia || undefined, photo: r.foto || undefined, video: r.video || undefined, note: l10n(r, 'nota'),
  };
}

function toEvent(r: Record<string, string>, lots: Record<string, string>[]): Event | undefined {
  const d = isoDate(r.fecha);
  if (!slugOk(r.slug) || !r.nombre || !d) return undefined;
  const kind = /^expo/.test(plain(r.tipo)) ? 'show' : 'auction';
  const hours = parseFloat(r.duracion_horas);
  return {
    slug: r.slug, name: r.nombre, kind, date: `${d}T${hhmm(r.hora)}:00-04:00`, hours: hours > 0 ? hours : undefined,
    venue: r.lugar || 'Fexpocruz · Santa Cruz', stream: r.transmision || undefined, catalogue: r.catalogo_pdf || undefined,
    about: l10n(r, 'descripcion'), note: l10n(r, 'nota'), video: r.video || undefined, credit: r.credito || undefined,
    lots: lots.filter((x) => x.remate === r.slug).map(toLot).filter((x): x is Lot => !!x),
  };
}

function toCustomer(r: Record<string, string>): Customer | undefined {
  if (!r.nombre || !r.lugar) return undefined;
  return {
    name: r.nombre, ranch: r.hacienda || undefined, place: r.lugar, region: r.departamento || undefined, country: r.pais || undefined,
    lat: num(r.lat), lng: num(r.lng), breed: r.raza || undefined, genetics: l10n(r, 'genetica'), result: l10n(r, 'resultado'),
    video: r.video || undefined, photo: r.foto || undefined,
  };
}

/** Minimal RFC 4180 CSV parser (quoted fields, doubled quotes, newlines inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { getContent, resetContentCache, parseCsv, isoDate } from '../src/lib/content.ts';
import { animals as codeAnimals } from '../src/data/animals.ts';

// Google's CSV export quotes every field.
const csv = (rows: string[][]) => rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
const TABS: Record<string, string> = {
  Animales: csv([
    ['publicar', 'slug', 'nombre', 'rgn', 'raza', 'sexo', 'categoria', 'nacimiento', 'genealogia', 'foto', 'video', 'credito', 'destacado', 'premios_es', 'premios_en', 'premios_pt', 'situacion_es', 'situacion_en', 'situacion_pt', 'texto_es', 'texto_en', 'texto_pt'],
    ['sí', 'toro-512', 'Toro 512 FIV Urucú', 'JNM 7001', 'Nelore', 'Macho', 'Reproductor', '06/03/2025', 'Padre × Madre (Abuelo)', 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view?usp=sharing', '', '', 'sí', 'Campeón Torete | MGTe Top 5%', '', '', '', '', '', 'Toro joven, "muy" precoz,\ncon buena estructura.', 'Young bull.', ''],
    ['no', 'oculto', 'Animal oculto', '', 'sindi', 'hembra', 'vaquilla', '', '', '', '', '', '', '', '', '', '', '', '', 'Texto', '', ''],
    ['', 'Mal Slug', 'Sin raza', '', '', 'hembra', 'vaquilla', '', '', '', '', '', '', '', '', '', '', '', '', 'Texto', '', ''],
  ]),
  Remates: csv([
    ['publicar', 'slug', 'nombre', 'tipo', 'fecha', 'hora', 'duracion_horas', 'lugar', 'transmision', 'catalogo_pdf', 'descripcion_es', 'descripcion_en', 'descripcion_pt', 'nota_es', 'nota_en', 'nota_pt', 'video', 'credito'],
    ['sí', 'remate-marzo-2027', '5.º Remate Evolución Genética', 'remate', '2027-03-06', '11:00', '5', 'Salón Guaraní · Fexpocruz', 'https://example.com/live', '', 'Cuarenta lotes.', '', '', '', '', '', '', ''],
    ['sí', 'expo-2027', 'Expocruz 2027', 'Exposición', '2027-09-24', '', '', '', '', '', '', '', '', '', '', '', '', ''],
  ]),
  Lotes: csv([
    ['publicar', 'remate', 'lote', 'animal', 'ficha', 'raza', 'sexo', 'nacimiento', 'genealogia', 'foto', 'video', 'nota_es', 'nota_en', 'nota_pt'],
    ['sí', 'remate-marzo-2027', '3', 'Toro 512 FIV Urucú', 'toro-512', '', '', '', '', '', '', '', '', ''],
    ['sí', 'remate-marzo-2027', '8', 'Ternera 77', '', 'sindi', 'hembra', '2026-01-10', 'X × Y', '', '', 'Al pie de la madre', '', ''],
    ['no', 'remate-marzo-2027', '9', 'Retirado', '', '', '', '', '', '', '', '', '', ''],
  ]),
};

const realFetch = globalThis.fetch;
function serve(handler: (sheet: string) => Response) {
  globalThis.fetch = (async (url: string | URL) => handler(new URL(String(url)).searchParams.get('sheet')!)) as typeof fetch;
}
beforeEach(() => { resetContentCache(); globalThis.fetch = realFetch; process.env.CONTENT_SHEET_ID = 'test-sheet'; });

test('reads animals, auctions and lots from the sheet', async () => {
  serve((sheet) => new Response(TABS[sheet]));
  const c = await getContent();
  assert.equal(c.source, 'sheet');
  assert.deepEqual(c.animals.map((a) => a.slug), ['toro-512'], 'rows marked "no" and invalid rows are skipped');
  const a = c.animals[0];
  assert.equal(a.breed, 'nelore'); assert.equal(a.sex, 'm'); assert.equal(a.role, 'bull'); assert.equal(a.born, '2025-03-06');
  assert.equal(a.featured, true);
  assert.equal(a.text.es, 'Toro joven, "muy" precoz,\ncon buena estructura.');
  assert.equal(a.text.pt, a.text.es, 'missing translations fall back to Spanish');
  assert.deepEqual(a.awards?.map((x) => x.es), ['Campeón Torete', 'MGTe Top 5%']);
  const [first, second] = c.events;
  assert.equal(first.slug, 'expo-2027', 'most recent first'); assert.equal(first.kind, 'show');
  assert.equal(second.date, '2027-03-06T11:00:00-04:00'); assert.equal(second.hours, 5);
  assert.deepEqual(second.lots?.map((l) => l.lot), [3, 8]);
  assert.equal(second.lots?.[1].sex, 'f');
  assert.equal(second.lots?.[1].note?.es, 'Al pie de la madre');
});

test('falls back to the data in the code when the sheet is not shared', async () => {
  serve(() => new Response('<!doctype html><title>Sign in</title>', { headers: { 'content-type': 'text/html' } }));
  const c = await getContent();
  assert.equal(c.source, 'code');
  assert.equal(c.animals, codeAnimals);
});

test('falls back when Google is unreachable', async () => {
  globalThis.fetch = (async () => { throw new Error('ECONNRESET'); }) as typeof fetch;
  assert.equal((await getContent()).source, 'code');
});

test('without CONTENT_SHEET_ID the code data is used and nothing is fetched', async () => {
  delete process.env.CONTENT_SHEET_ID;
  serve(() => { throw new Error('should not fetch'); });
  assert.equal((await getContent()).source, 'code');
});

test('CSV and date parsing', () => {
  assert.deepEqual(parseCsv('a,"b,c","d ""e"""\r\n1,2,3'), [['a', 'b,c', 'd "e"'], ['1', '2', '3']]);
  assert.equal(isoDate('2027-3-6'), '2027-03-06');
  assert.equal(isoDate('6/3/2027'), '2027-03-06');
  assert.equal(isoDate('marzo'), undefined);
});

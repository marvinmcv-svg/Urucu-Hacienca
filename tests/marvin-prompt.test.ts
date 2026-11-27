import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marvinSystem, marvinToday } from '../src/lib/marvin-prompt.ts';
import { animals } from '../src/data/animals.ts';
import { events } from '../src/data/events.ts';

const content = { animals, events, customers: [{ name: 'Juan', ranch: 'Estancia X', place: 'San Ignacio', result: { es: 'a', en: 'Calves 20 kg heavier', pt: 'a' } }], source: 'code' as const };

test("Marvin's knowledge includes genetics, semen, customers and catalogue pages", () => {
  const p = marvinSystem(content);
  assert.match(p, /Galáctico FIV Urucú.*genetic evaluation: MGTe, Top 1%/);
  assert.match(p, /Genio FIV Urucú.*semen available \(collected at ApexGen Bolivia\)/);
  assert.match(p, /Estancia X, Juan in San Ignacio; says: "Calves 20 kg heavier"/);
  assert.match(p, /catalogue page: \/\{lang\}\/remates\/evolucion-genetica-sindi-2026\//);
  assert.equal(marvinSystem(content), p, 'built once per content snapshot');
});

test('today note names the next auction, or says none is announced', () => {
  assert.match(marvinToday(events, new Date('2026-11-01T00:00:00-04:00')), /Upcoming auctions: 4\.º Remate Evolución Genética Sindi/);
  assert.match(marvinToday(events, new Date('2027-01-01T00:00:00-04:00')), /No upcoming auction has been announced yet/);
});

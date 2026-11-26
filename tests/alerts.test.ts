import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/lib/alerts.ts';

test('a valid sign-up is cleaned', () => {
  const r = validate({ name: '  Juan   Pérez ', phone: '7716 5787', breeds: ['sindi', 'hacker'], interest: 'bulls', lang: 'es', page: '/es/remates/' });
  assert.ok(r.ok);
  assert.deepEqual(r.value, { name: 'Juan Pérez', phone: '+59177165787', breeds: ['sindi'], interest: 'bulls', lang: 'es', page: '/es/remates/' });
});

test('numbers with a country code are kept; Bolivian 8-digit mobiles get +591', () => {
  const phone = (p: string) => { const r = validate({ name: 'Ana', phone: p }); return r.ok ? r.value.phone : r.error; };
  assert.equal(phone('+55 65 99999-1234'), '+5565999991234');
  assert.equal(phone('69012345'), '+59169012345');
  assert.equal(phone('123'), 'phone');
});

test('missing name or junk input is rejected; unknown interest and language fall back', () => {
  assert.deepEqual(validate({ name: 'A', phone: '+59177165787' }), { ok: false, error: 'name' });
  assert.deepEqual(validate(null), { ok: false, error: 'bad' });
  const r = validate({ name: 'Ana', phone: '+59177165787', interest: '=HYPERLINK()', lang: 'xx' });
  assert.ok(r.ok); assert.equal(r.value.interest, 'all'); assert.equal(r.value.lang, 'es');
});

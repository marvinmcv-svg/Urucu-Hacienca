// Validation for "Avísenme" sign-ups (shared by the API route and its tests).
import { isLocale } from '../i18n/ui.ts';

export const BREEDS = ['nelore', 'nelore-mocho', 'sindi'] as const;
export const INTERESTS = ['bulls', 'females', 'semen', 'all'] as const;

/** Returns the cleaned sign-up, or an error code the form can show. */
export function validate(body: unknown):
  | { ok: true; value: { name: string; phone: string; breeds: string[]; interest: string; lang: string; page: string } }
  | { ok: false; error: 'name' | 'phone' | 'bad' } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'bad' };
  const b = body as Record<string, unknown>;
  const str = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, n) : '');
  const name = str(b.name, 80);
  if (name.length < 2) return { ok: false, error: 'name' };
  const digits = str(b.phone, 40).replace(/[^\d]/g, '');
  if (digits.length < 8 || digits.length > 15) return { ok: false, error: 'phone' };
  // Bolivian mobile numbers without country code (8 digits starting with 6 or 7) get +591.
  const phone = `+${digits.length === 8 && /^[67]/.test(digits) ? `591${digits}` : digits}`;
  const breeds = Array.isArray(b.breeds) ? b.breeds.filter((x): x is string => (BREEDS as readonly string[]).includes(x as string)) : [];
  const interest = (INTERESTS as readonly string[]).includes(b.interest as string) ? (b.interest as string) : 'all';
  const lang = isLocale(b.lang as string) ? (b.lang as string) : 'es';
  const page = str(b.page, 200);
  return { ok: true, value: { name, phone, breeds, interest, lang, page } };
}

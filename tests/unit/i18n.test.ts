import { describe, expect, it } from 'vitest';
import { en } from '@/ui/i18n/en';
import { th } from '@/ui/i18n/th';

const THAI = /[\u0E00-\u0E7F]/;
type Leaf = [path: string, text: string];
const leaves = (value: unknown, path = ''): Leaf[] => {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') return [[path, String((value as (...a: string[]) => string)('1', '2', '3', '4'))]];
  return Object.entries(value as object).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
};

describe('translations', () => {
  const thai = leaves(th),
    english = leaves(en);
  it('cover the same messages', () => {
    expect(english.map(([p]) => p)).toEqual(thai.map(([p]) => p));
  });
  it('are never empty', () => {
    expect([...thai, ...english].filter(([, text]) => !text.trim())).toEqual([]);
  });
  it('do not mix languages', () => {
    // The switch button names the other language in that language.
    expect(english.filter(([p, text]) => THAI.test(text) && p !== 'switchLanguage')).toEqual([]);
    const latin = thai.filter(([p, text]) => !THAI.test(text) && p !== 'switchLanguage').map(([p]) => p);
    expect(latin).toEqual([]);
  });
});

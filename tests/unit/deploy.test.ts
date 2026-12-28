import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Cloudflare's _headers file as { path: { header: value } }. */
const cloudflare = () => {
  const rules: Record<string, Record<string, string>> = {};
  let path = '';
  for (const line of readFileSync('public/_headers', 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    if (!/^\s/.test(line)) rules[(path = line.trim().replace('*', ''))] = {};
    else rules[path][line.slice(0, line.indexOf(':')).trim()] = line.slice(line.indexOf(':') + 1).trim();
  }
  return rules;
};
const vercel = () => {
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
    headers: { source: string; headers: { key: string; value: string }[] }[];
  };
  return Object.fromEntries(
    headers.map((h) => [h.source.replace('(.*)', ''), Object.fromEntries(h.headers.map((x) => [x.key, x.value]))]),
  );
};

describe('response headers', () => {
  it('are the same on Cloudflare and Vercel', () => {
    expect(vercel()).toEqual(cloudflare());
  });
  it('keep hashed files for a year and never the page itself', () => {
    expect(cloudflare()['/assets/']['Cache-Control']).toBe('public, max-age=31536000, immutable');
    expect(cloudflare()['/']).not.toHaveProperty('Cache-Control');
  });
});

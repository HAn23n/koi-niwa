import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetRabbit, rabbit } from '@/domain/animals/rabbit';
import { BOOK_IDS, book, found, stepBook } from '@/domain/book';
import { viewport } from '@/domain/camera';
import { on } from '@/domain/events';
import { parseMusicLink, playerUrl } from '@/domain/musicLink';
import { parseSettings } from '@/domain/settings';

const empty = () => {
  for (const id of BOOK_IDS) delete book[id];
};
beforeEach(empty);
afterEach(() => {
  empty();
  resetRabbit();
  viewport.rect = [0, 0, 1, 1];
});

describe('the collection book', () => {
  it('has every moment on one page only', () => {
    expect(new Set(BOOK_IDS).size).toBe(BOOK_IDS.length);
    expect(BOOK_IDS).toHaveLength(23);
  });
  it('stamps a moment once and keeps the first day', () => {
    const news: string[] = [],
      off = on('found', (id) => news.push(id));
    book.cat = '2026-01-02';
    found('cat');
    found('frog');
    found('frog');
    off();
    expect(news).toEqual(['frog']);
    expect(book.cat).toBe('2026-01-02');
  });
  it('counts a visitor only when the screen shows it', () => {
    rabbit.st = 'sit';
    viewport.rect = [0.2, 0, 0.26, 1];
    for (let i = 0; i < 90; i++) stepBook(1 / 30);
    expect(book.rabbit).toBeUndefined();
    viewport.rect = [0, 0, 1, 1];
    for (let i = 0; i < 90; i++) stepBook(1 / 30);
    expect(book.rabbit).toBeDefined();
  });
});

describe('music links', () => {
  const ID = '4uLU6hMCjMI75M1A2tKUQC',
    embed = (text: string) => {
      const link = parseMusicLink(text);
      return link && playerUrl(link);
    };
  it.each([
    [`https://open.spotify.com/track/${ID}?si=abc`, `https://open.spotify.com/embed/track/${ID}`],
    [`open.spotify.com/intl-th/album/${ID}`, `https://open.spotify.com/embed/album/${ID}`],
    [` spotify:playlist:${ID} `, `https://open.spotify.com/embed/playlist/${ID}`],
  ])('reads %s', (text, url) => expect(embed(text)).toBe(url));
  it.each([
    '',
    'hello',
    'javascript:alert(1)',
    'https://example.com/track/' + ID,
    'https://open.spotify.com.example.com/track/' + ID,
    'https://open.spotify.com/user/someone',
    'https://open.spotify.com/track/"><script>',
    'https://youtu.be/dQw4w9WgXcQ',
  ])('refuses "%s"', (text) => expect(embed(text)).toBeNull());
  it('drops a link it cannot read from a save', () => {
    expect(parseSettings({ musicLink: 'https://example.com' })).toEqual({});
    expect(parseSettings({ musicLink: 'spotify:track:' + ID })).toHaveProperty('musicLink');
  });
});

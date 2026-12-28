import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { bookRead } from '@/app/actions';
import { app } from '@/app/state';
import { BOOK, BOOK_IDS, BOOK_PAGES, type BookId } from '@/domain/book';
import { Switch } from '../components/controls';
import { Icon } from '../components/Icon';
import { Sketch } from '../components/Sketch';
import { useLocale, useMessages } from '../i18n';
import { useApp } from '../useApp';

/** Nothing on a page of the book sits quite straight. */
const TILT = [-1.6, 1.2, 0.8, -1.1, -0.7, 1.5];
const pageOf = (id: BookId | undefined) =>
  Math.max(
    0,
    BOOK_PAGES.findIndex((page) => (BOOK[page] as readonly BookId[]).includes(id!)),
  );

/** A notebook of drawings. Each is stamped once, on the day it was first seen. */
export function BookTab() {
  const { book: t } = useMessages(),
    locale = useLocale(),
    book = useApp((s) => s.book);
  // What is new since last time gets its stamp in front of the reader's eyes.
  const [fresh] = useState(() => app.get().bookNew),
    [at, setAt] = useState(() => pageOf(fresh[0]));
  // Both ends: things may be found while the book lies open.
  useEffect(() => {
    bookRead();
    return bookRead;
  }, []);

  const leaf = useRef<HTMLDivElement>(null);
  const turnTo = (next: number) => {
    setAt(next);
    leaf.current?.closest('.panel-body')?.scrollTo(0, 0);
  };

  const page = BOOK_PAGES[at],
    ids: readonly BookId[] = BOOK[page],
    seen = (list: readonly BookId[]) => list.filter((id) => book[id]).length;
  const date = (day: string) =>
    new Date(`${day}T12:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <>
      <div className="leaf" key={page} ref={leaf}>
        <div className="leaf-head">
          <h3>{t.pages[page]}</h3>
          <span>{t.of(seen(ids), ids.length)}</span>
          {seen(ids) === ids.length && <Seal text="完" />}
        </div>
        <ul className="finds">
          {ids.map((id, i) => {
            const day = book[id],
              [name, hint] = t.items[id];
            return (
              <li
                key={id}
                className={day ? (fresh.includes(id) ? 'find fresh' : 'find') : 'find missing'}
                style={{ '--tilt': `${TILT[i]}deg`, '--i': i } as CSSProperties}
              >
                <div className="art">
                  {day ? <Sketch of={id} /> : <span aria-hidden="true">?</span>}
                  {day && <Seal text="見" />}
                </div>
                <b>{day ? name : t.missing}</b>
                <small>{day ? date(day) : hint}</small>
              </li>
            );
          })}
        </ul>
      </div>
      <nav className="turn" aria-label={t.turn}>
        <button type="button" aria-label={t.previous} disabled={at === 0} onClick={() => turnTo(at - 1)}>
          <Icon name="back" />
        </button>
        <span aria-live="polite">{t.page(at + 1, BOOK_PAGES.length)}</span>
        <button
          type="button"
          aria-label={t.next}
          disabled={at === BOOK_PAGES.length - 1}
          onClick={() => turnTo(at + 1)}
        >
          <Icon name="forward" />
        </button>
      </nav>
      <p className="tally">{t.total(seen(BOOK_IDS), BOOK_IDS.length)}</p>
      <Switch setting="bookT" title={t.notify} />
    </>
  );
}

const Seal = ({ text }: { text: string }) => (
  <i className="seal" lang="ja" aria-hidden="true">
    {text}
  </i>
);

import { BOOK } from '@/domain/book';
import { Group, Label, Switch } from '../components/controls';
import { Icon } from '../components/Icon';
import { useLocale, useMessages } from '../i18n';
import { useApp } from '../useApp';

export function BookTab() {
  const { book: t } = useMessages(),
    locale = useLocale(),
    book = useApp((s) => s.book);
  const date = (day: string) =>
    new Date(`${day}T12:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Group>
      <Switch setting="bookT" title={t.notify} />
      <Label title={t.seen} value={t.of(BOOK.filter((id) => book[id]).length, BOOK.length)} />
      <ul className="book">
        {BOOK.map((id) => {
          const entry = book[id],
            [name, hint] = t.items[id];
          return (
            <li key={id} className={entry ? 'bk' : 'bk no'}>
              {entry ? <Icon name="ok" /> : <span />}
              <span>{name}</span>
              <em>{entry && t.times(entry.n)}</em>
              <small>{entry ? t.first(date(entry.d)) : hint}</small>
            </li>
          );
        })}
      </ul>
    </Group>
  );
}

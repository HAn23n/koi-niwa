import { useRef, useState } from 'react';
import { closeTab, fireworks, floatBoat, releaseWish } from '@/app/actions';
import { WISH_COLORS } from '@/domain/wishes';
import { Chip, Group, Label, Note } from '../components/controls';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';

/** On a phone the panel covers the pond, so it gets out of the way of the lantern. */
const isNarrow = () => innerWidth < 760;

export function WishTab() {
  const { wish: t } = useMessages(),
    dark = useApp((s) => s.dark),
    [text, setText] = useState(''),
    [color, setColor] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const submit = () => {
    const wish = text.trim();
    if (!wish) {
      input.current?.focus();
      return;
    }
    releaseWish(wish, color);
    setText('');
    if (isNarrow()) closeTab();
  };
  return (
    <>
      <Group>
        <Label title={t.label} />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            ref={input}
            className="wtext"
            value={text}
            maxLength={40}
            placeholder={t.placeholder}
            aria-label={t.label}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="wcols" role="group" aria-label={t.colors}>
            {WISH_COLORS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                style={{ background: c.paper }}
                title={t.color[c.id]}
                aria-label={t.color[c.id]}
                aria-pressed={i === color}
                onClick={() => setColor(i)}
              />
            ))}
          </div>
          <button type="submit" className="go">
            {dark ? t.release : t.releaseAtNight}
          </button>
        </form>
      </Group>
      <Note>{t.note}</Note>
      <Note>{t.privacy}</Note>
      <Group>
        <Chip
          onClick={() => {
            floatBoat();
            if (isNarrow()) closeTab();
          }}
        >
          {t.boat}
        </Chip>
        <Note>{t.boatNote}</Note>
      </Group>
      <Group>
        <Chip
          onClick={() => {
            fireworks();
            if (isNarrow()) closeTab();
          }}
        >
          {dark ? t.fireworks : t.fireworksAtNight}
        </Chip>
      </Group>
    </>
  );
}

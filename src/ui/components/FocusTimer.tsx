/** A 25-minute focus timer. Built and kept, but switched off in `features.ts` for now. */
import { useEffect, useState } from 'react';
import { session } from '@/app/session';
import { useMessages } from '../i18n';

const FULL = 25 * 60_000;

export function FocusTimer() {
  const { focus: t } = useMessages(),
    [left, setLeft] = useState(FULL),
    [end, setEnd] = useState<number | null>(null);

  useEffect(() => {
    if (end === null) return;
    const timer = setInterval(() => {
      const rest = end - Date.now();
      setLeft(Math.max(0, rest));
      if (rest > 0) return;
      setEnd(null);
      session.audio?.bell();
    }, 250);
    return () => clearInterval(timer);
  }, [end]);

  const toggle = () => {
    if (end !== null) {
      setEnd(null);
      return;
    }
    session.audio?.prime();
    const from = left || FULL;
    setLeft(from);
    setEnd(Date.now() + from);
  };
  const seconds = Math.ceil(left / 1000),
    two = (n: number) => String(n).padStart(2, '0');
  return (
    <div className="focus" role="timer" aria-label={t.label}>
      <span>{left ? `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}` : t.done}</span>
      <button type="button" onClick={toggle}>
        {end !== null ? t.pause : t.start}
      </button>
      <button
        type="button"
        onClick={() => {
          setEnd(null);
          setLeft(FULL);
        }}
      >
        {t.reset}
      </button>
    </div>
  );
}

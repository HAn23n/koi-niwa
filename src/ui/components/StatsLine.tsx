import { useMessages } from '../i18n';
import { useApp } from '../useApp';

/** Frame rate, work per frame, picture size and graphics card, for players who asked to see them. */
export function StatsLine() {
  const { prefs } = useMessages(),
    stats = useApp((s) => s.stats);
  if (!stats) return null;
  const t = prefs.statsText,
    { fps, hz, cpu, gpu, width, height, msaa, lowered, card } = stats;
  return (
    <div className="stats">
      <b>
        {fps} {t.fps}
      </b>{' '}
      / {hz} Hz
      <br />
      {t.cpu} {cpu.toFixed(1)} ms
      {gpu !== null && ` · ${t.gpu} ${gpu.toFixed(1)} ms`}
      <br />
      {width} × {height}
      {msaa > 0 && ` · ${msaa}×`}
      {lowered && ` · ${t.lowered}`}
      <br />
      {card}
    </div>
  );
}

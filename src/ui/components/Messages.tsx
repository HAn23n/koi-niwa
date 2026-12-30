/** Everything that appears over the pond by itself: loading and error screens, toasts, breathing, the veil. */
import { backToClassic, stopBreathing } from '@/app/actions';
import type { Toast } from '@/app/state';
import { place } from '@/domain/place';
import { useMessages } from '../i18n';
import { Sketch } from './Sketch';
import { useApp } from '../useApp';

export function StatusScreen() {
  const { status: t } = useMessages(),
    status = useApp((s) => s.status),
    percent = useApp((s) => Math.round(s.loaded * 100));
  if (status === 'ready') return null;
  if (status === 'loading' || status === 'recovering') {
    return (
      <div className={`status ${status}`} role="status">
        <div className="ripples" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <p>{t[status]}</p>
        {status === 'loading' && (
          <>
            <div
              className="progress"
              role="progressbar"
              aria-label={t[status]}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <i style={{ transform: `scaleX(${percent / 100})` }} />
            </div>
            <p className="slow">{t.loadingNote}</p>
          </>
        )}
      </div>
    );
  }
  return <Failure text={t[status]} reload={status === 'unsupported' ? undefined : t.reload} />;
}

/** A full-screen explanation, with a reload button when reloading can help, and a way out of the player's own garden. */
export function Failure({ text: [title, detail], reload }: { text: string[]; reload?: string }) {
  const { garden: t } = useMessages();
  return (
    <div className="status failed" role="alert">
      <h1>{title}</h1>
      <p>{detail}</p>
      {reload && (
        <button type="button" className="go" onClick={() => location.reload()}>
          {reload}
        </button>
      )}
      {place.kind === 'mine' && (
        <button type="button" className="go soft" onClick={backToClassic}>
          {t.places.classic}
        </button>
      )}
    </div>
  );
}

export function ToastMessage() {
  const t = useMessages(),
    toast = useApp((s) => s.toast);
  const text = (m: Toast) =>
    m.kind === 'found'
      ? t.toast.found(t.book.items[m.item][0])
      : m.kind === 'grownUp'
        ? t.toast.grownUp(m.name)
        : t.toast.calmDone;
  return (
    <div className="toast-area" role="status">
      {toast && (
        <div className={toast.kind === 'found' ? 'toast found' : 'toast'} key={toast.id}>
          {toast.kind === 'found' && <Sketch of={toast.item} />}
          {text(toast)}
        </div>
      )}
    </div>
  );
}

export function Breathing() {
  const { breath: t } = useMessages(),
    breath = useApp((s) => s.breath);
  if (!breath) return null;
  return (
    <div className="breath">
      <p className="breath-text" aria-live="polite">
        {t.phases[breath.phase]}
      </p>
      <span className="breath-left">{t.left(breath.minutes)}</span>
      <button type="button" className="breath-stop" onClick={stopBreathing}>
        {t.stop}
      </button>
    </div>
  );
}

export function Veil() {
  const on = useApp((s) => s.veil);
  return <div className={on ? 'veil on' : 'veil'} />;
}

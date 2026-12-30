import { turnView, zoomView } from '@/app/actions';
import { useMessages } from '../i18n';
import { Icon } from './Icon';

const EIGHTH = Math.PI / 4;

/** Moves the view of the player's own garden, for those who do not find the gestures. */
export function PlotControls() {
  const { plot: t } = useMessages();
  const buttons = [
    ['plus', t.zoomIn, () => zoomView(0.8)],
    ['minus', t.zoomOut, () => zoomView(1.25)],
    ['turnLeft', t.turnLeft, () => turnView(-EIGHTH)],
    ['turnRight', t.turnRight, () => turnView(EIGHTH)],
  ] as const;
  return (
    <div className="plot-controls" role="group" aria-label={t.controls}>
      {buttons.map(([icon, name, press]) => (
        <button key={icon} type="button" aria-label={name} title={name} onClick={press}>
          <Icon name={icon} />
        </button>
      ))}
    </div>
  );
}

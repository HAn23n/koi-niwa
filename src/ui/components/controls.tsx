/** The controls every settings tab is built from. */
import { type CSSProperties, type ReactNode, useId } from 'react';
import { changeSettings } from '@/app/actions';
import type { Settings } from '@/domain/settings';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';
import { Icon, type IconName } from './Icon';

type KeysOf<V> = { [K in keyof Settings]: Settings[K] extends V ? K : never }[keyof Settings];

export const Group = ({ children }: { children: ReactNode }) => <div className="f">{children}</div>;
export const Note = ({ children }: { children: ReactNode }) => <p className="note">{children}</p>;
export const Label = ({ title, value }: { title: string; value?: ReactNode }) => (
  <div className="lab">
    <b>{title}</b>
    <span>{value}</span>
  </div>
);

const percent = (off: string) => (v: number) => (v <= 0.001 ? off : `${Math.round(v * 100)}%`);

interface TilesProps<K extends keyof Settings> {
  setting: K;
  title: string;
  options: readonly { value: Settings[K]; label: string; icon?: IconName; swatch?: string }[];
  columns?: number;
  /** One low row, for an option that belongs to the tiles above it. */
  wide?: boolean;
  hideTitle?: boolean;
}

/** Pick one of a few. */
export function Tiles<K extends keyof Settings>({
  setting,
  title,
  options,
  columns = options.length,
  wide,
  hideTitle,
}: TilesProps<K>) {
  const current = useApp((s) => s.settings[setting]);
  return (
    <div className={hideTitle ? 'f joined' : 'f'}>
      {!hideTitle && <Label title={title} />}
      <div className="tiles" role="group" aria-label={title} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            className={wide ? 'tile wide' : 'tile'}
            aria-pressed={current === o.value}
            onClick={() => changeSettings({ [setting]: o.value })}
          >
            {o.icon && <Icon name={o.icon} />}
            <span>
              {o.swatch && <i className="cs" style={{ background: o.swatch }} />}
              {o.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface RangeProps {
  setting: KeysOf<number>;
  title: string;
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
}

export function Range({ setting, title, min, max, step, format }: RangeProps) {
  const value = useApp((s) => s.settings[setting]),
    t = useMessages(),
    text = (format ?? percent(t.off))(value);
  return (
    <div className="f">
      <Label title={title} value={text} />
      <Slider
        label={title}
        text={text}
        {...{ value, min, max, step }}
        onChange={(v) => changeSettings({ [setting]: v })}
      />
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  text?: string;
  onChange(value: number): void;
}
export const Slider = ({ label, value, min, max, step, text, onChange }: SliderProps) => (
  <input
    type="range"
    {...{ min, max, step, value }}
    aria-label={label}
    aria-valuetext={text}
    style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
    onChange={(e) => onChange(Number(e.target.value))}
  />
);

export function Switch({ setting, title }: { setting: KeysOf<boolean>; title: string }) {
  const on = useApp((s) => s.settings[setting]),
    id = useId();
  return (
    <button
      type="button"
      className="sw"
      role="switch"
      aria-checked={on}
      aria-labelledby={id}
      onClick={() => changeSettings({ [setting]: !on })}
    >
      <span id={id}>{title}</span>
      <i />
    </button>
  );
}

export const Chip = ({ onClick, disabled, children }: { onClick(): void; disabled?: boolean; children: ReactNode }) => (
  <button type="button" className="chip" disabled={disabled} onClick={onClick}>
    {children}
  </button>
);

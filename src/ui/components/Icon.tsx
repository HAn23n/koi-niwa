/** Line icons, 24 x 24, drawn with the current text colour. */
import type { ReactNode } from 'react';

const PATHS = {
  scene: (
    <>
      <circle cx="8" cy="8.5" r="3.4" />
      <path d="M8 2v1.3M2.6 4.4l.9.7M1.8 9.6l1.2-.3M13.4 4.4l-.9.7" />
      <path d="M9.5 20h8a3.7 3.7 0 0 0 .5-7.4 5 5 0 0 0-9.3 1A3.3 3.3 0 0 0 9.5 20Z" />
    </>
  ),
  blossom: (
    <>
      <circle cx="12" cy="12" r="1.8" />
      <path d="M12 10.2C9.5 7.5 10 4.2 12 3c2 1.2 2.5 4.5 0 7.2ZM13.7 11.4c1.8-3.2 5.1-3.7 6.9-2.2-.5 2.3-3.5 3.8-6.9 2.2ZM13.1 13.5c3.6.7 5.1 3.7 4.2 5.8-2.3.3-4.7-2-4.2-5.8ZM10.9 13.5c.5 3.8-1.9 6.1-4.2 5.8-.9-2.1.6-5.1 4.2-5.8ZM10.3 11.4C6.9 13 3.9 11.5 3.4 9.2c1.8-1.5 5.1-1 6.9 2.2Z" />
    </>
  ),
  fish: (
    <>
      <path d="M3 12c3-4.7 9.5-6.2 14-1.5L21 7v10l-4-3.5C12.5 18.2 6 16.7 3 12Z" />
      <path d="M7.5 11v.01M11.5 9c1 1.8 1 4.2 0 6" />
    </>
  ),
  life: (
    <>
      <path d="M12 8v10M12 8c-1-3.5-5-5.5-8-4 0 4.5 3 7 8 7M12 8c1-3.5 5-5.5 8-4 0 4.5-3 7-8 7M12 11.5c-3.5 0-6 2-5.5 5.5 3 1 5-.5 5.5-3.5M12 11.5c3.5 0 6 2 5.5 5.5-3 1-5-.5-5.5-3.5" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
      <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h8M16 17h4" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="14" cy="17" r="2" />
    </>
  ),
  dawn: (
    <>
      <path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 9V4M9.5 6 12 3.5 14.5 6M4.5 11.5l1.3 1M19.5 11.5l-1.3 1" />
    </>
  ),
  day: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </>
  ),
  dusk: (
    <>
      <path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 3.5V9M9.5 6.5 12 9l2.5-2.5M4.5 11.5l1.3 1M19.5 11.5l-1.3 1" />
    </>
  ),
  night: (
    <>
      <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />
    </>
  ),
  auto: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  mist: (
    <>
      <path d="M4 8h11M18 8h2M3 12h4M10 12h11M5 16h9M17 16h3" />
    </>
  ),
  rain: (
    <>
      <path d="M7 14.5a4 4 0 0 1 .3-8 5.3 5.3 0 0 1 10.2 1.6 3.3 3.3 0 0 1-.5 6.4M8.5 17l-1 3M12.5 15.5l-1 3M16.5 17l-1 3" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C4 10 9 4.5 20 4c.5 11-5 16-13.5 13.5M5 19c2-4.5 5-7.5 9.5-9.5" />
    </>
  ),
  x: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  cam: (
    <>
      <path d="M3 15c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M7 11a5 5 0 0 1 10 0" />
    </>
  ),
  maple: (
    <>
      <path d="M12 21v-6M12 15l-5.5 1 .8-2.5L3.5 11l2.7-.8L5.5 6.5 9 8l3-5 3 5 3.5-1.5-.7 3.7 2.7.8-3.8 2.5.8 2.5Z" />
    </>
  ),
  snow: (
    <>
      <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.8 4.5 12 6.5l2.2-2M9.8 19.5l2.2-2 2.2 2M4 11l2.7-1L6 7M20 13l-2.7 1 .7 3M20 11l-2.7-1L18 7M4 13l2.7 1L6 17" />
    </>
  ),
  wish: (
    <>
      <path d="M8 4h8M9 4 6.5 9v7L9 20h6l2.5-4V9L15 4M12 9.5c1.8 2 1.8 4.5 0 5.5-1.8-1-1.8-3.5 0-5.5Z" />
    </>
  ),
  ok: (
    <>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  slash: <path d="M4 4l16 16" />,
  book: <path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3ZM5 17a3 3 0 0 1 3-3h11M9 8.5h6" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  previous: <path d="M18 6v12l-9-6ZM6 6v12" />,
  next: <path d="M6 6v12l9-6ZM18 6v12" />,
  back: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  forward: <path d="M9.5 5.5 16 12l-6.5 6.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  turnLeft: <path d="M5 5v5h5M5.6 10a7.5 7.5 0 1 1-.6 5" />,
  turnRight: <path d="M19 5v5h-5M18.4 10a7.5 7.5 0 1 0 .6 5" />,
  play: <path d="M8 5.5v13l11-6.5Z" />,
  pause: <path d="M8 6v12M16 6v12" />,
} satisfies Record<string, ReactNode>;
export type IconName = keyof typeof PATHS;

export const Icon = ({ name, also }: { name: IconName; also?: IconName }) => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
    {PATHS[name]}
    {also && PATHS[also]}
  </svg>
);

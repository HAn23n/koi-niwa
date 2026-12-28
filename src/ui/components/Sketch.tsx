/** The drawings in the collection book: ink over a wash of colour, 100 x 84. */
import type { ReactNode } from 'react';
import type { BookId } from '@/domain/book';

const INDIGO = '#3d6488',
  SKY = '#7fa6bd',
  RED = '#c4492f',
  ORANGE = '#dc8a3e',
  GOLD = '#e0b04e',
  MOSS = '#74895a',
  PINK = '#e3a0a6',
  BROWN = '#946a45',
  TAN = '#c9a67c',
  CREAM = '#fbf5e6',
  INK = '#33281d';

/** A patch of colour without an outline. */
const Wash = ({ d, c, o = 0.85 }: { d: string; c: string; o?: number }) => (
  <path d={d} fill={c} opacity={o} stroke="none" />
);
/** A thinner line, for fur, feathers and water. */
const Fine = ({ d, o = 0.7 }: { d: string; o?: number }) => <path d={d} strokeWidth="1.1" opacity={o} />;
const Eye = ({ x, y, r = 1.9 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />
    <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.32} fill={CREAM} stroke="none" />
  </>
);
const Water = ({ y = 72, x = 50, w = 34 }: { y?: number; x?: number; w?: number }) => (
  <Fine
    d={`M${x - w} ${y}q${w / 4}-3 ${w / 2} 0t${w / 2} 0 ${w / 2} 0 ${w / 2} 0M${x - w * 0.5} ${y + 5}q${w / 8}-2 ${w / 4} 0t${w / 4} 0 ${w / 4} 0 ${w / 4} 0`}
  />
);
/** A koi from above, swimming to the right. */
const Koi = ({ at, s = 1, patch = RED }: { at: string; s?: number; patch?: string }) => (
  <g transform={`${at} scale(${s})`}>
    <path d="M6-6q0-8-8-11 0 7 1 12M6 6q0 8-8 11 0-7 1-12" fill={CREAM} />
    <path d="M-19 0q-8-9-16-9 5 9 0 18 8 0 16-9Z" fill={CREAM} />
    <path d="M-20 0Q-8-9 9-7 22-5 24 0 22 5 9 7-8 9-20 0Z" fill={CREAM} />
    <Wash
      d="M13-6.2Q22-5 23.4 0 20 4 14 2 9-2 13-6.2ZM-6-6.6Q2-8.2 6-7 7 0 0 3-7 1-6-6.6ZM-17-1q5-4 7-3 1 5-3 5.5Z"
      c={patch}
    />
    <circle cx="18.5" cy="-3.3" r="1" fill={INK} stroke="none" />
    <circle cx="18.5" cy="3.3" r="1" fill={INK} stroke="none" />
  </g>
);

const DRAWINGS: Record<BookId, { wash: string; art: ReactNode }> = {
  bird: {
    wash: SKY,
    art: (
      <>
        <Wash d="M41 40Q38 58 50 65q14 3 17-9 1-14-8-20Z" c={ORANGE} />
        <Wash d="M60 34q-8 4-13 2 2-16 14-17 11 0 13 9-3 6-14 6Z" c={INDIGO} />
        <Wash d="M48 32Q31 40 29 62l-9 14 15-9q15-4 17-20 0-10-4-15Z" c={INDIGO} />
        <Wash d="M62 29q6-2 9 1-3 5-9 4Z" c={ORANGE} />
        <path d="M47 35Q46 20 60 18q11 0 14 9l20 5-21 4q-2 6-6 6 3 18-6 23-14 4-21-3l-20 14 9-14Q28 42 47 35Z" />
        <path d="M49 38Q52 58 32 65" />
        <Fine d="M36 48q8 3 13 0M33 56q8 2 13-1M52 22q4-2 8-1M50 27q3-2 6-2" />
        <Eye x={66} y={26} />
        <path d="M87 24q7 3 6 14-1 8-6 11l2 5-6-1-5 2 3-7q-3-8 1-14 2-6 5-10Z" fill={CREAM} />
        <Wash d="M87 25q5 3 5 12-4 1-7-4 0-4 2-8Z" c={SKY} />
        <path d="M50 66v5M57 66v5" />
        <path d="M22 74q30-6 62-1" strokeWidth="3.2" />
      </>
    ),
  },
  cat: {
    wash: GOLD,
    art: (
      <>
        <Wash d="M33 36 31 13l12 9q7-2 14 0l12-9-2 23q3 16-9 19 14 7 13 21H27q-1-14 12-21-9-4-6-19Z" c={ORANGE} />
        <Wash d="M41 40q9-5 18 0 2 9-9 11-11-2-9-11ZM43 57q7 5 14 0 3 10 0 19H43q-3-9 0-19Z" c={CREAM} o={0.9} />
        <path d="M33 36 31 13l12 9q7-2 14 0l12-9-2 23q1 17-17 18-18-1-17-18Z" />
        <path d="M38 52q-13 8-11 24h44q2-16-10-24" />
        <path d="M71 74q16 2 15-12-1-7-6-7" />
        <Fine d="M50 22v8M44 23l1 6M56 23l-1 6M33 36l6 1M34 42l5-1M67 36l-6 1M66 42l-5-1M29 63l7 2M28 69l7 1M69 63l-6 2M70 69l-6 1" />
        <path d="M39 37q3.5-4 7 0M54 37q3.5-4 7 0" />
        <path d="m48 42 2 2 2-2ZM50 44v2q-3 3-5 1M50 46q3 3 5 1" strokeWidth="1.4" />
        <Fine d="M37 44l-11-2M37 47l-10 2M63 44l11-2M63 47l10 2" />
        <path d="M44 76v-8M56 76v-8" />
        <path d="m75 13 6-5M77 19l8-2M72 9l2-6" stroke={RED} />
      </>
    ),
  },
  paw: {
    wash: SKY,
    art: (
      <>
        <Wash d="M4 8q28-6 42 16 14 16 10 28-5 9-15 5-6-5-7-14Q24 34 4 34Z" c={ORANGE} />
        <Wash d="M40 44q8-3 15 0 4 12-7 15-10-2-8-15Z" c={CREAM} />
        <path d="M4 8q28-6 42 16 14 16 10 28-5 9-15 5-6-5-7-14Q24 34 4 34" />
        <path d="M43 58q-1-5 1-7M50 58q0-5 0-7" strokeWidth="1.4" />
        <Fine d="M18 7q3 8 0 14M28 11q2 7-2 13M37 18q0 7-6 11M13 34q3-5 2-9" />
        <path d="M33 62q14-7 28 0-14 7-28 0Z" />
        <Fine d="M23 62q24-14 48 0-24 14-48 0ZM12 62q35-22 70 0-35 21-70 0Z" o={0.55} />
        <path d="M66 46q3 4 0 6-3-2 0-6ZM74 38q2 3 0 5-2-2 0-5Z" fill={SKY} strokeWidth="1.3" />
      </>
    ),
  },
  turtle: {
    wash: MOSS,
    art: (
      <>
        <Wash d="M19 55Q24 25 50 24q26 1 30 31-30 7-61 0Z" c={MOSS} />
        <Wash
          d="M78 46q3-13 13-10 7 4 4 11-6 5-15 6ZM26 58l-6 11q8 2 12-2l2-7ZM66 60l3 8q8 2 11-2l-5-9ZM20 54l-8 4 9 1Z"
          c={GOLD}
        />
        <path d="M19 55Q24 25 50 24q26 1 30 31-30 7-61 0Z" />
        <path
          d="M39 28q11 8 22 0M39 28 32 43M61 28l8 15M50 32l-10 11 4 14M50 32l10 11-4 14M32 43h8M60 43h9M32 43l-9 7M69 43l9 7"
          strokeWidth="1.4"
        />
        <path d="M78 46q3-13 13-10 7 4 4 11-6 5-15 6M26 58l-6 11q8 2 12-2l2-6M66 60l3 8q8 2 11-2l-5-9M20 54l-8 4 9 1" />
        <Eye x={89} y={42} />
        <path d="M95 47q-3 0-5-1" strokeWidth="1.3" />
        <Water y={74} />
      </>
    ),
  },
  frog: {
    wash: MOSS,
    art: (
      <>
        <Wash d="M27 48Q30 30 50 30q6-9 14-6 5-1 5 5 15 5 13 15-9 10-28 9-16 2-27-5Z" c={MOSS} />
        <Wash d="M56 52q14 1 26-8-1 6-4 9-10 6-22-1Z" c={CREAM} />
        <path d="M82 44q2-10-13-15 0-6-5-6-8-2-14 7-20 0-23 18 14 7 27 5 19 1 28-9Z" />
        <path d="M82 44q-12 3-19-1" strokeWidth="1.4" />
        <circle cx="64" cy="28" r="4.2" fill={GOLD} />
        <Eye x={65} y={28} />
        <path d="M15 57 5 68l9 2M9 64l-7-1" />
        <path d="M44 48Q34 34 20 40 9 46 14 57q14 5 27-1 5-3 3-8Z" fill={MOSS} />
        <path d="M62 52l9 8 11-1M71 60l6 5M71 60l1 7" />
        <Fine d="M40 35q3 1 3 4M34 41q3 1 3 3M49 36q2 2 1 4" />
        <path d="M18 77q32-8 66 0-12 6-34 6t-32-6Z" fill={MOSS} fillOpacity="0.5" />
      </>
    ),
  },
  fry: {
    wash: SKY,
    art: (
      <>
        <Koi at="translate(42 32) rotate(-14)" s={1.15} />
        <Koi at="translate(74 52) rotate(-24)" s={0.42} patch={ORANGE} />
        <Koi at="translate(54 62) rotate(-8)" s={0.42} />
        <Koi at="translate(28 66) rotate(-20)" s={0.42} patch={INDIGO} />
        <Fine d="M8 50q7-3 14 0M70 20q7-3 15 0M78 70q6-2 11 0M76 26q4-1 7 0" />
      </>
    ),
  },
  rabbit: {
    wash: TAN,
    art: (
      <>
        <Wash
          d="M20 68Q12 44 33 38q15-3 22 4-1-12 8-15Q50 14 49 3q11 3 17 21-1-12 4-20 7 9 3 24 11 3 11 14-2 7-14 8 0 12 3 18Z"
          c={BROWN}
          o={0.7}
        />
        <Wash d="M73 38q6 0 10 4-2 6-11 7-3-6 1-11ZM52 6q8 7 12 19-9-9-12-19Z" c={CREAM} />
        <circle cx="18" cy="60" r="5.5" fill={CREAM} />
        <path d="M22 66Q14 44 33 38q14-3 23 3-2-11 7-14Q50 14 49 3q11 3 17 21-1-12 4-20 7 9 3 24 11 3 11 13-2 8-14 9 0 10 4 18H56l5-4" />
        <path d="M27 69q-3-16 11-17 12 2 12 17H26" />
        <path d="M61 50q-1 8 2 14" />
        <Eye x={73} y={36} r={2.2} />
        <path d="M84 41q-3 3-5 1" strokeWidth="1.3" />
        <Fine d="M78 44l12-1M78 46l11 3M24 48l4-4M31 44l4-3M34 58l4-3M41 60l4-2M54 6q6 8 9 17" />
        <Fine d="M8 72q40-3 84-1M84 71l2-9M88 71l5-8M10 71l-3-8" />
      </>
    ),
  },
  squirrel: {
    wash: ORANGE,
    art: (
      <>
        <Wash
          d="M40 72Q10 70 9 42 9 12 29 11q15 1 11 17-9-1-7 12 3 10 11 16-1-15 9-19-4-14 7-17l-1-9 9 7q10 4 11 13-3 9-13 10 7 14 2 31Z"
          c={RED}
          o={0.7}
        />
        <Wash d="M58 44q9 8 7 27H54q0-14 4-27Z" c={CREAM} />
        <path d="M44 57Q34 50 33 40q-2-13 7-12 4-16-11-17Q9 12 9 42q1 28 31 30h28q5-17-2-31 10-1 13-10-1-9-11-13l-9-7 1 9q-11 3-7 17-11 6-9 20Z" />
        <Eye x={68} y={28} r={2.2} />
        <path d="M79 31q-2 2-4 1" strokeWidth="1.3" />
        <path d="M56 48q8 6 16 0" />
        <path d="M71 43q6-3 9 0 1 8-4 10-6-2-5-10Z" fill={TAN} />
        <path d="M70 43q5-5 11 0Z" fill={BROWN} />
        <path d="M50 72q-2-14 9-13 8 3 7 13M62 72h12" />
        <Fine d="M17 28q5-8 12-9M15 40q1-9 7-14M17 52q-1-8 3-13M25 62q-5-6-4-12M34 67q-6-3-8-8M76 32l9-1M76 34l8 3" />
        <path d="M6 76q42-6 88 0" strokeWidth="3.2" />
      </>
    ),
  },
  ducks: {
    wash: SKY,
    art: (
      <>
        <Wash
          d="M44 58q-7-14 6-18 10-2 17 1 5-4 3-13 2-9 11-9 9 2 8 11 0 6-4 10 3 14-9 19-19 4-32-1Z"
          c={BROWN}
          o={0.75}
        />
        <Wash d="M71 33q4 5 14 5-1 5-3 7-8 1-13-5Z" c={CREAM} />
        <Wash d="m89 26 9 4-9 3ZM22 55l6 2-6 2ZM2 0" c={ORANGE} o={1} />
        <path d="M44 58q-7-14 6-18l-8-3q12 1 25 4 5-4 3-13 2-9 11-9 9 2 8 11 0 6-4 10 3 14-9 19-19 4-32-1Z" />
        <path d="m89 26 9 4-9 3" />
        <Eye x={83} y={26} />
        <path d="M51 45q9-3 16 2-3 9-13 8-4-4-3-10Z" />
        <Fine d="M56 48q5 0 8 2M56 52q4 1 7 0M77 28q4-1 6-1" />
        <g>
          <path d="M20 66q-4-9 4-10-1-8 6-8 7 1 6 8 0 8-5 11Z" fill={GOLD} />
          <path d="m36 54 5 2-5 2" fill={ORANGE} />
          <Eye x={32} y={53} r={1.5} />
          <path d="M3 69q-3-8 4-9-1-7 5-7 6 1 5 7 0 7-4 10Z" fill={GOLD} />
          <path d="m17 59 5 2-5 1" fill={ORANGE} />
          <Eye x={13.5} y={57.5} r={1.4} />
        </g>
        <Water y={70} x={56} w={38} />
      </>
    ),
  },
  owl: {
    wash: INDIGO,
    art: (
      <>
        <circle cx="83" cy="17" r="9" fill={GOLD} fillOpacity="0.9" strokeWidth="1.3" />
        <Wash d="M29 38Q28 13 50 13t21 25q2 24-10 32H39Q27 62 29 38Z" c={BROWN} o={0.85} />
        <Wash d="M39 46q11 6 22 0 4 14-4 24H43q-8-10-4-24Z" c={CREAM} />
        <path d="M29 38Q28 13 50 13t21 25q2 24-10 32H39Q27 62 29 38Z" />
        <path
          d="M50 27q-5-8-13-4-6 6-2 14 6 7 13 2l2-4 2 4q7 5 13-2 4-8-2-14-8-4-13 4Z"
          fill={CREAM}
          strokeWidth="1.4"
        />
        <Eye x={42} y={31} r={3.6} />
        <Eye x={58} y={31} r={3.6} />
        <path d="m50 34-2 4 2 4 2-4Z" fill={GOLD} strokeWidth="1.3" />
        <path d="M31 46q-1 16 9 24M69 46q1 16-9 24" />
        <Fine d="M46 49v4M54 49v4M50 53v5M44 57v4M56 57v4M50 62v4M46 17l1 4M50 16v5M54 17l-1 4M33 52l4 1M34 58l4 1M67 52l-4 1M66 58l-4 1" />
        <path d="M43 70v4M46 70v4M54 70v4M57 70v4" />
        <path d="M8 77q40-8 86-2M80 74l8-8" strokeWidth="3.2" />
      </>
    ),
  },
  fly: {
    wash: MOSS,
    art: (
      <>
        <g fill={SKY} fillOpacity="0.55">
          <path d="M57 34Q34 8 14 12q0 12 42 25Z" />
          <path d="M55 38Q24 24 9 34q6 11 46 7Z" />
          <path d="M61 34q2-28 18-31 9 7-14 34Z" />
          <path d="M64 38q21-20 32-12 2 10-31 15Z" />
        </g>
        <Fine d="M56 35Q38 18 20 15M54 39q-22-7-39-3M62 34q6-18 16-26M66 39q16-10 26-9" />
        <path d="M57 41 30 68" stroke={RED} strokeWidth="4.5" />
        <Fine d="m51 44 3 3M46 49l3 3M41 54l3 3M36 59l3 3" o={0.9} />
        <path d="M55 35q8-3 10 4-2 7-9 6-5-4-1-10Z" fill={RED} />
        <circle cx="66" cy="33" r="4.2" fill={MOSS} />
        <circle cx="61" cy="30" r="3" fill={MOSS} />
        <path d="M28 82q4-20 34-36" />
        <path d="M30 78q12-12 26-9-6 12-26 9Z" fill={MOSS} fillOpacity="0.6" />
      </>
    ),
  },
  butt: {
    wash: PINK,
    art: (
      <>
        <path d="M50 34Q41 7 21 8q-9 12 5 25 10 6 24 3Z" fill={ORANGE} fillOpacity="0.85" />
        <path d="M50 34Q61 9 80 13q7 12-7 23-11 5-23 1Z" fill={ORANGE} fillOpacity="0.85" />
        <path d="M49 38q-17-4-19 9 3 9 11 6 8-5 8-15Z" fill={GOLD} fillOpacity="0.85" />
        <path d="M51 38q17-2 18 10-3 9-11 5-7-5-7-15Z" fill={GOLD} fillOpacity="0.85" />
        <Fine
          d="M49 34Q40 18 26 14M48 35q-10-4-20-8M51 34q10-14 24-16M52 36q10-2 20-7M48 40q-7 3-12 8M52 40q7 3 11 8"
          o={0.9}
        />
        <path d="M50 28v21" strokeWidth="3.6" />
        <path d="M50 27q-2-9-8-12M50 27q2-8 9-11" strokeWidth="1.3" />
        <g fill={PINK}>
          <path d="M50 62q-14-12-22-4 3 10 22 7ZM50 62q14-12 22-4-3 10-22 7ZM50 63q-9 2-10 12 8 3 10-11ZM50 63q9 2 10 12-8 3-10-11Z" />
        </g>
        <circle cx="50" cy="61" r="4" fill={GOLD} />
      </>
    ),
  },
  moon: {
    wash: INDIGO,
    art: (
      <>
        <circle cx="50" cy="29" r="19" fill={CREAM} />
        <Wash
          d="M40 20q9-4 10 3-2 7-9 4-5-3-1-7ZM55 32q7-3 8 3-2 6-8 4-4-4 0-7ZM42 37q4-1 5 2-2 3-5 1Z"
          c={TAN}
          o={0.6}
        />
        <Fine d="M10 24q8-4 16-1 6 3 12 0M66 38q8-4 14-1 6 2 11-1" />
        <g fill={CREAM}>
          <path d="M34 59q16-5 32 0-16 5-32 0Z" />
          <path d="M38 67q13-4 26 0-13 4-26 0Z" />
          <path d="M43 75q8-3 15 0-8 3-15 0Z" />
        </g>
        <Fine d="M12 58q7-3 14 0M74 60q8-3 16 0M20 68q6-2 11 0M70 69q7-3 13 0M26 76q5-2 10 0M64 77q6-2 11 0" />
      </>
    ),
  },
  firefly: {
    wash: INDIGO,
    art: (
      <>
        {[
          [30, 24, 12],
          [68, 17, 9],
          [77, 45, 11],
          [46, 48, 8],
        ].map(([x, y, r]) => (
          <g key={x} stroke="none" fill={GOLD}>
            <circle cx={x} cy={y} r={r} opacity="0.32" />
            <circle cx={x} cy={y} r={r * 0.58} opacity="0.55" />
            <circle cx={x} cy={y} r={r * 0.28} fill="#fff3c4" />
          </g>
        ))}
        <path
          d="M27 19q-4-9-11-8 1 7 9 10ZM32 18q2-10 9-10 1 7-7 12Z"
          fill={CREAM}
          fillOpacity="0.8"
          strokeWidth="1.3"
        />
        <path d="M27 21q3-6 6 0l-1 6q-2 2-4 0Z" fill={RED} strokeWidth="1.3" />
        <g strokeWidth="2.2" stroke="#3e5232">
          <path d="M16 80q3-22-6-36M24 80q-1-20 8-31M34 80q6-15 1-27M60 80q-3-16 5-26M70 80q0-14 9-20M82 80q4-18 11-25" />
        </g>
        <Fine d="M6 80h88" />
      </>
    ),
  },
  bolt: {
    wash: INDIGO,
    art: (
      <>
        <Wash d="M22 40q-13-2-11-13 3-9 14-7 5-14 21-12 11 2 14 11 14-4 20 6 4 13-10 15Z" c={INDIGO} o={0.65} />
        <path d="M22 40q-13-2-11-13 3-9 14-7 5-14 21-12 11 2 14 11 14-4 20 6 4 13-10 15" />
        <path d="M25 20q7 0 10 5M60 19q-6 1-9 6" strokeWidth="1.4" />
        <path d="M54 34 40 54h11l-8 23 23-30H54l9-13Z" fill={GOLD} />
        <path d="m24 47-4 10M32 47l-5 13M74 46l-4 10M82 45l-5 13M20 65l-3 8M78 66l-3 8" strokeWidth="1.3" />
      </>
    ),
  },
  petal: {
    wash: PINK,
    art: (
      <>
        <g transform="translate(37 40)" fill={PINK}>
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0-3Q-13-13-6-25l5 4 7-4Q13-12 0-3Z" fillOpacity="0.85" />
          ))}
          {[36, 108, 180, 252, 324].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0 0v-9" strokeWidth="1.1" />
          ))}
          <circle r="3" fill={RED} stroke="none" />
        </g>
        <g fill={PINK} strokeWidth="1.5">
          <path d="M72 22q8-6 14 0-2 9-13 7Z" />
          <path d="M79 48q5-8 12-4 1 9-10 9Z" />
          <path d="M66 66q8-6 13 0-3 8-12 6Z" />
        </g>
        <Fine d="M62 38q14-7 20-2 3 5-3 6-4 0-4-4M56 56q16 2 26 4M52 72q-20 4-38-3M64 12q14-5 26-1" />
      </>
    ),
  },
  maple: {
    wash: ORANGE,
    art: (
      <>
        <path
          d="M46 58 32 63l2-9-18 0 7-8L9 36l14-2-3-12 13 8L43 7l10 23 13-8-3 12 14 2-14 10 7 8-18 0 2 9Z"
          fill={RED}
          fillOpacity="0.85"
        />
        <Fine d="M44 56 43 16M44 54 24 26M44 54l19-28M44 55 17 38M44 55l26-17M44 56l-19-5M44 56l19-5" o={0.8} />
        <path d="M44 55q0 12 7 21" />
        <path
          d="m82 58-6 2 1-4-7 0 3-3-5-4 6-1-1-5 5 3 4-9 4 9 5-3-1 5 5 1-5 4 3 3-7 0 1 4Z"
          fill={ORANGE}
          strokeWidth="1.5"
        />
        <path d="M82 57q0 6-3 9" strokeWidth="1.4" />
        <Fine d="M66 74q12 4 24-1M74 16q10-4 18 0M80 23q6-2 11 0" />
      </>
    ),
  },
  snow: {
    wash: SKY,
    art: (
      <>
        <g transform="translate(43 41)" stroke={INDIGO} strokeWidth="2.2">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0 0v-32M0-13l-7-7M0-13l7-7M0-22l-6-6M0-22l6-6" />
          ))}
          <path d="m0-8 7 4v8l-7 4-7-4v-8Z" fill={CREAM} />
        </g>
        <g stroke={INDIGO} strokeWidth="1.5">
          {[
            [83, 20, 8],
            [84, 62, 10],
          ].map(([x, y, r]) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              {[0, 60, 120].map((a) => (
                <path key={a} transform={`rotate(${a})`} d={`M0-${r}V${r}`} />
              ))}
            </g>
          ))}
        </g>
        <g fill={CREAM} strokeWidth="1.2">
          <circle cx="76" cy="40" r="2.6" />
          <circle cx="10" cy="14" r="2.2" />
          <circle cx="9" cy="66" r="2.8" />
          <circle cx="68" cy="76" r="2" />
        </g>
      </>
    ),
  },
  wish: {
    wash: GOLD,
    art: (
      <>
        <circle cx="50" cy="38" r="29" fill={GOLD} opacity="0.35" stroke="none" />
        <path d="M31 24h38l-4 36H35Z" fill="#fbe3a4" />
        <Wash d="M50 34q9 10 0 20-9-10 0-20Z" c={ORANGE} />
        <path d="M31 24h38l-4 36H35ZM27 24h46M33 60h34" />
        <path d="M34 24 41 13h18l7 11" fill={RED} fillOpacity="0.8" />
        <Fine d="M43 24l1 36M57 24l-1 36M32 36h36M34 48h32" />
        <path d="M33 60q17 9 34 0" />
        <Water y={71} />
        <Fine d="M12 20l4-4M84 16l4 4M10 40h5M85 40h5" />
      </>
    ),
  },
  boat: {
    wash: SKY,
    art: (
      <>
        <path d="M50 12 30 47h40Z" fill={CREAM} />
        <Wash d="M50 12v35h20Z" c={RED} o={0.75} />
        <path d="M50 12 30 47h40ZM50 12v35" />
        <path d="M10 38 28 64h44l18-26-20 9H30Z" fill={CREAM} />
        <Wash d="M50 47h20l20-9-18 26H50Z" c={RED} o={0.6} />
        <path d="M10 38 28 64h44l18-26-20 9H30ZM30 47l-2 17M70 47l2 17M50 47v17" />
        <Water y={70} />
      </>
    ),
  },
  fireworks: {
    wash: INDIGO,
    art: (
      <>
        {[
          { x: 37, y: 34, r: 26, n: 14, c: RED },
          { x: 76, y: 25, r: 16, n: 11, c: GOLD },
          { x: 70, y: 60, r: 13, n: 10, c: ORANGE },
        ].map(({ x, y, r, n, c }) => (
          <g key={x} transform={`translate(${x} ${y})`} stroke={c} strokeWidth="2.2">
            {Array.from({ length: n }, (_, i) => (
              <g key={i} transform={`rotate(${(i * 360) / n})`}>
                <path d={`M0-${r * 0.3}Q1.5-${r * 0.6} 0-${r * (i % 2 ? 0.78 : 0.94)}`} />
                <circle cy={-r * (i % 2 ? 0.98 : 1.15)} r="1.5" fill={c} stroke="none" />
              </g>
            ))}
            <circle r="2" fill={c} stroke="none" />
          </g>
        ))}
        <Fine d="M37 66q-1 8 1 14M77 44q1 2 0 4" />
        <Fine d="M8 80q10-7 20-3 12-6 24-1 14-5 26 0 8-2 14 3" />
      </>
    ),
  },
  dive: {
    wash: INDIGO,
    art: (
      <>
        <Wash d="M4 20q12-6 23 0t23 0 23 0 23 0v54q-46 10-92 0Z" c={SKY} o={0.45} />
        <path d="M4 20q12-6 23 0t23 0 23 0 23 0" />
        <Fine d="M20 25 12 48M36 25l-4 16M66 25l5 20M82 25l8 22" o={0.35} />
        <path d="M24 50Q36 34 58 38q14 3 18 12-5 11-20 13-20 2-32-13Z" fill={CREAM} />
        <Wash d="M58 38q14 3 18 12-3 2-10 1-8-4-8-13ZM36 42q8-5 15-4-1 9-10 11-6-1-5-7Z" c={RED} />
        <path d="M25 50Q13 38 7 40q5 10 1 21 8 0 17-11Z" fill={CREAM} />
        <path d="M44 38q4-8 14-7l-2 7M50 63q-1 7-9 8 1-5 2-8" fill={CREAM} />
        <Eye x={69} y={48} />
        <path d="M76 51l4 5M66 41q-4 9 0 18" strokeWidth="1.4" />
        <g fill={CREAM} strokeWidth="1.3">
          <circle cx="84" cy="42" r="2.6" />
          <circle cx="89" cy="34" r="1.9" />
          <circle cx="85" cy="28" r="1.4" />
        </g>
        <path d="M18 80q3-9-2-16M80 80q-4-8 2-15M86 80q0-5 4-9" stroke={MOSS} strokeWidth="2.2" />
      </>
    ),
  },
  calm: {
    wash: PINK,
    art: (
      <>
        <path d="M63 11Q38 1 23 21 10 44 27 63q19 17 42 6 22-15 14-40-4-10-12-15" strokeWidth="5.5" opacity="0.85" />
        <Fine d="M68 11q-4-3-9-4M66 15q-3-3-8-4" />
        <g fill={PINK} strokeWidth="1.6">
          <path d="M50 53Q28 53 27 40q13-1 23 13ZM50 53q22 0 23-13-13-1-23 13Z" />
          <path d="M50 53Q33 45 37 31q11 5 13 22ZM50 53q17-8 13-22-11 5-13 22Z" />
          <path d="M50 53q-10-13 0-27 10 14 0 27Z" />
        </g>
        <Water y={60} w={20} />
      </>
    ),
  },
};

/** Three wobbly rounds of thin paint, darker where they overlap, as a wash dries. */
const POOLS = [
  'M50 5Q80 3 90 26 99 52 78 70 52 86 26 74 3 60 8 34 18 8 50 5Z',
  'M46 9Q74 5 86 28 92 54 72 68 48 80 28 70 9 56 14 34 22 14 46 9Z',
  'M54 8Q80 12 84 36 88 60 64 72 38 78 20 62 8 42 22 22 36 8 54 8Z',
];

export function Sketch({ of }: { of: BookId }) {
  const { wash, art } = DRAWINGS[of];
  return (
    <svg
      className="sketch"
      viewBox="0 0 100 84"
      aria-hidden="true"
      fill="none"
      stroke={INK}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {POOLS.map((d) => (
        <path key={d} d={d} fill={wash} opacity="0.13" stroke="none" />
      ))}
      {art}
    </svg>
  );
}

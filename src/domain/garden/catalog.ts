/** Every kind of thing the player can put in the garden. */
export type Category = 'bushes' | 'stones' | 'decorations' | 'water';
export type Surface = 'land' | 'water' | 'any' | 'bank' | 'bridge';
export interface Kind {
  category: Category;
  size: readonly [w: number, d: number]; // cells, before turning
  surface: Surface;
  height: number; // metres, for picking and for leaving out what is out of view
  weight: number; // triangles
  onBridge?: true;
  max?: { of: readonly ItemId[]; count: number };
  winterOnly?: true;
  /** Metres. Keeps fish out: a circle for each entry, before turning. */
  blocks?: readonly [x: number, z: number, r: number][];
  light?: { y: number; strength: number; glow: 'lamp' | 'mushroom' };
}

export const ITEM_IDS = [
  'bush',
  'bushBig',
  'hedge',
  'azalea',
  'fern',
  'grass',
  'flowersPink',
  'flowersWhite',
  'reeds',
  'rockBig',
  'rockSmall',
  'steppingStone',
  'fence',
  'stoneLantern',
  'lowLantern',
  'postLantern',
  'paperLantern',
  'mushrooms',
  'umbrella',
  'bench',
  'basin',
  'shishi',
  'snowman',
  'bridge',
  'bridgeLong',
  'torii',
  'lilyPad',
  'lotus',
  'flatRock',
] as const;
export type ItemId = (typeof ITEM_IDS)[number];

const kind = (
  category: Category,
  w: number,
  d: number,
  surface: Surface,
  height: number,
  weight: number,
  more?: Partial<Kind>,
): Kind => ({ category, size: [w, d], surface, height, weight, ...more });

const pads = { of: ['lilyPad', 'lotus'], count: 20 } as const;
const lamp = (y: number, strength: number) => ({ light: { y, strength, glow: 'lamp' } as const });

export const CATALOG: Record<ItemId, Kind> = {
  bush: kind('bushes', 2, 2, 'land', 0.38, 1796),
  bushBig: kind('bushes', 4, 4, 'land', 0.65, 4116),
  hedge: kind('bushes', 4, 2, 'land', 0.44, 2826),
  azalea: kind('bushes', 3, 3, 'land', 0.45, 3498),
  fern: kind('bushes', 3, 3, 'land', 0.28, 1350),
  grass: kind('bushes', 2, 2, 'land', 0.34, 900),
  flowersPink: kind('bushes', 2, 2, 'land', 0.18, 1158),
  flowersWhite: kind('bushes', 2, 2, 'land', 0.18, 1158),
  reeds: kind('bushes', 2, 2, 'any', 0.58, 456),
  rockBig: kind('stones', 3, 3, 'any', 0.4, 506, { blocks: [[0, 0, 0.36]] }),
  rockSmall: kind('stones', 2, 2, 'any', 0.18, 272, { blocks: [[0, 0, 0.21]] }),
  steppingStone: kind('stones', 2, 2, 'land', 0.04, 90),
  fence: kind('stones', 4, 1, 'land', 0.45, 712),
  stoneLantern: kind('decorations', 2, 2, 'land', 0.49, 432, lamp(0.27, 1.25)),
  lowLantern: kind('decorations', 2, 2, 'land', 0.34, 1500, lamp(0.2, 1.25)),
  postLantern: kind('decorations', 1, 1, 'land', 0.7, 600, lamp(0.6, 1.5)),
  paperLantern: kind('decorations', 1, 1, 'land', 0.23, 600, { onBridge: true, ...lamp(0.085, 1.5) }),
  mushrooms: kind('decorations', 1, 1, 'land', 0.16, 600, { light: { y: 0.07, strength: 0.3, glow: 'mushroom' } }),
  umbrella: kind('decorations', 2, 2, 'land', 0.72, 1500, { onBridge: true }),
  bench: kind('decorations', 4, 2, 'land', 0.22, 400),
  basin: kind('decorations', 2, 2, 'land', 0.2, 1200),
  shishi: kind('decorations', 3, 2, 'bank', 0.55, 900, { max: { of: ['shishi'], count: 1 } }),
  snowman: kind('decorations', 2, 2, 'land', 0.4, 1500, { winterOnly: true }),
  bridge: kind('decorations', 3, 8, 'bridge', 0.2, 1200),
  bridgeLong: kind('decorations', 3, 12, 'bridge', 0.2, 1800),
  torii: kind('water', 3, 1, 'water', 0.5, 900, {
    blocks: [
      [-0.16, 0, 0.035],
      [0.16, 0, 0.035],
    ],
  }),
  lilyPad: kind('water', 2, 2, 'water', 0.03, 600, { max: pads }),
  lotus: kind('water', 2, 2, 'water', 0.14, 1500, { max: pads }),
  flatRock: kind('water', 2, 2, 'water', 0.08, 900, { blocks: [[0, 0, 0.24]] }),
};

/** Triangles of all placed things together, and how many of them. */
export const BUDGET = 900_000,
  MOST_ITEMS = 400,
  /** Height of the planks of a bridge. */
  BRIDGE_Y = 0.17;

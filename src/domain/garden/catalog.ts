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
  bushBig: kind('bushes', 4, 4, 'land', 0.7, 4500),
  hedge: kind('bushes', 4, 2, 'land', 0.45, 3000),
  azalea: kind('bushes', 3, 3, 'land', 0.5, 3500),
  fern: kind('bushes', 3, 3, 'land', 0.4, 3000),
  grass: kind('bushes', 2, 2, 'land', 0.35, 900),
  flowersPink: kind('bushes', 2, 2, 'land', 0.18, 1200),
  flowersWhite: kind('bushes', 2, 2, 'land', 0.18, 1200),
  reeds: kind('bushes', 2, 2, 'any', 0.6, 900),
  rockBig: kind('stones', 3, 3, 'any', 0.4, 900, { blocks: [[0, 0, 0.3]] }),
  rockSmall: kind('stones', 2, 2, 'any', 0.18, 500, { blocks: [[0, 0, 0.18]] }),
  steppingStone: kind('stones', 2, 2, 'land', 0.04, 300),
  fence: kind('stones', 4, 1, 'land', 0.45, 1500),
  stoneLantern: kind('decorations', 2, 2, 'land', 0.49, 432, lamp(0.27, 1.25)),
  lowLantern: kind('decorations', 2, 2, 'land', 0.35, 624, lamp(0.175, 1.25)),
  postLantern: kind('decorations', 1, 1, 'land', 0.8, 212, lamp(0.66, 1.5)),
  paperLantern: kind('decorations', 1, 1, 'land', 0.23, 40, { onBridge: true, ...lamp(0.085, 1.5) }),
  mushrooms: kind('decorations', 1, 1, 'land', 0.18, 552, { light: { y: 0.1, strength: 0.3, glow: 'mushroom' } }),
  umbrella: kind('decorations', 2, 2, 'land', 0.7, 800, { onBridge: true }),
  bench: kind('decorations', 4, 2, 'land', 0.23, 202),
  basin: kind('decorations', 2, 2, 'land', 0.24, 778),
  shishi: kind('decorations', 3, 2, 'bank', 0.55, 900, { max: { of: ['shishi'], count: 1 } }),
  snowman: kind('decorations', 2, 2, 'land', 0.48, 1342, { winterOnly: true }),
  bridge: kind('decorations', 3, 8, 'bridge', 0.23, 728),
  bridgeLong: kind('decorations', 3, 12, 'bridge', 0.23, 988),
  torii: kind('water', 3, 1, 'water', 0.76, 840, {
    blocks: [
      [-0.23, 0, 0.04],
      [0.23, 0, 0.04],
    ],
  }),
  lilyPad: kind('water', 2, 2, 'water', 0.03, 600, { max: pads }),
  lotus: kind('water', 2, 2, 'water', 0.14, 1500, { max: pads }),
  flatRock: kind('water', 2, 2, 'water', 0.08, 240, { blocks: [[0, 0, 0.25]] }),
};

/** Triangles of all placed things together, and how many of them. */
export const BUDGET = 900_000,
  MOST_ITEMS = 400,
  /** Height of the planks of a bridge. */
  BRIDGE_Y = 0.17;

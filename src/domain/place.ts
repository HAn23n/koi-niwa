/** Which garden is open, and the measures that differ between the two. */
import { POOL_H, POOL_W, POOL_X0, POOL_Z0 } from '@/shared/projection';

export interface Place {
  kind: 'classic' | 'mine';
  /** What the waves and the shore map cover: x, z, width, depth. */
  frame: readonly [number, number, number, number];
  sim: readonly [number, number];
  /** Spring of the wave equation. Scaled with the cell size, so waves keep their speed. */
  spring: number;
  shoreMap: readonly [number, number];
  /** Middle and 1 / half of the depth range, in metres from the camera. */
  depth: readonly [number, number];
  /** How far a tap reaches along a ray. */
  reach: number;
  shadow: { center: readonly [number, number, number]; half: number; depth: number };
}

const PLACES: Record<Place['kind'], Place> = {
  classic: {
    kind: 'classic',
    frame: [POOL_X0, POOL_Z0, POOL_W, POOL_H],
    sim: [640, 412],
    spring: 0.3,
    shoreMap: [155, 100],
    depth: [5.2, 0.2],
    reach: 14,
    shadow: { center: [0, 0.7, -4.4], half: 4.6, depth: 6 },
  },
  mine: {
    kind: 'mine',
    frame: [-8, -9, 16, 12],
    sim: [1280, 960],
    spring: 0.18,
    shoreMap: [320, 240],
    depth: [12.2, 1 / 12],
    reach: 40,
    shadow: { center: [0, 0.7, -3], half: 10.5, depth: 14 },
  },
};

export let place = PLACES.classic;

/** Chosen before the pond starts: the engine sizes its textures by it. */
export const choosePlace = (kind: Place['kind']) => {
  place = PLACES[kind];
};

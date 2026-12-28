/** Seeded random numbers: the garden must grow the same way on every visit. `state` can be saved and resumed. */
export interface Rng {
  (min?: number, max?: number): number;
  state: number;
}

export function createRng(seed: number): Rng {
  const next = ((min = 0, max = 1) => {
    next.state = (next.state * 16807) % 2147483647;
    return min + (next.state / 2147483647) * (max - min);
  }) as Rng;
  next.state = seed;
  return next;
}

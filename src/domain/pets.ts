/** The five named fish that remember being fed. */
import { clamp } from '@/shared/math';

export interface Pet {
  name: string;
  kind: number;
  seed: number;
  meals: number;
}
export type PetStage = 'shy' | 'warming' | 'knows' | 'parent' | 'friend';
export const KIND_COUNT = 6;

const FIRST_PETS: [string, number, number][] = [
  ['มะลิ', 0, 0.13],
  ['ส้มโอ', 1, 0.4],
  ['หมึก', 2, 0.77],
  ['ทองหยิบ', 3, 0.2],
  ['แดงน้อย', 4, 0.52],
];
export const firstPets = (): Pet[] => FIRST_PETS.map(([name, kind, seed]) => ({ name, kind, seed, meals: 0 }));
/** The fish of the garden that is open. */
export const pets = firstPets();

const HERO_LEN = [0.62, 0.6, 0.58, 0.56, 0.6];

export const grown = (m: number) => 1 - Math.exp(-m / 70);

export const petLength = (i: number) => HERO_LEN[i] * (0.86 + 0.42 * grown(pets[i].meals));

export const GROWN = 80;

export const petStage = (meals: number, hasFry: boolean): PetStage =>
  meals < 10 ? 'shy' : meals < 30 ? 'warming' : meals < GROWN ? 'knows' : hasFry ? 'parent' : 'friend';

/** Reads saved fish back, repairing anything out of range. One that is missing comes from `base`. */
export function parsePets(raw: unknown, base: readonly Pet[]): Pet[] | null {
  if (!Array.isArray(raw)) return null;
  return base.map((pet, i) => {
    const q = raw[i];
    if (!q || typeof q !== 'object') return { ...pet };
    return {
      name: String(q.name ?? '').slice(0, 16),
      kind: clamp(q.kind | 0, 0, KIND_COUNT - 1),
      seed: clamp(+q.seed || 0, 0, 1),
      meals: clamp(q.meals | 0, 0, 99999),
    };
  });
}

/** Clock and weather shared by the whole simulation, plus the ripples waiting for the water solver. */
import { place } from '@/domain/place';

export interface Pulse {
  d: number;
  a: number;
}
export const world = {
  time: 0,
  wet: 0,
  raining: false,
  misty: false,
  mist: 0,
  flash: 0,
  nextBolt: 10,
  pulses: [] as Pulse[],
  reducedMotion: false,
};
/** [x, z, radius, height], measured from the corner of the water's frame. */
export const drops: [number, number, number, number][] = [];

export function ripple(x: number, z: number, r: number, a: number) {
  if (drops.length < 200) drops.push([x - place.frame[0], z - place.frame[1], r, a]);
}

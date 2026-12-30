/**
 * How the simulation tells the outside world that something happened. The domain only emits; sound, storage and
 * the interface listen. This keeps the domain free of Web Audio, the DOM and WebGL.
 */
import type { BookId } from '@/domain/book';

export interface Events {
  plop: [x: number, volume: number];
  knock: [x: number];
  chime: [x: number];
  purr: [x: number];
  chirp: [x: number];
  quack: [x: number];
  hoot: [x: number];
  boom: [x: number];
  thunder: [power: number, delay: number];
  /** Hearts float up from a world point. */
  hearts: [at: number[]];
  /** The screen goes dark while the camera passes the surface. */
  veil: [on: boolean];
  /** The main light changed direction, so the shadow map is stale. */
  sunMoved: [];
  fed: [petId: number];
  petsChanged: [];
  grownUp: [name: string];
  wishInk: [text: string, slot: number, color: number];
  wishesChanged: [];
  /** The player's garden was laid out differently; `water` tells whether its ponds changed too. */
  gardenChanged: [water: boolean];
  /** Something the interface shows about the editor changed; not sent for every cell the pointer passes. */
  editChanged: [];
  found: [id: BookId];
  breath: [];
  calmDone: [];
}
type Listener<K extends keyof Events> = (...args: Events[K]) => void;
const listeners = new Map<keyof Events, Set<Listener<never>>>();

export function on<K extends keyof Events>(type: K, fn: Listener<K>): () => void {
  let set = listeners.get(type);
  if (!set) listeners.set(type, (set = new Set()));
  set.add(fn as Listener<never>);
  return () => void set.delete(fn as Listener<never>);
}

export function emit<K extends keyof Events>(type: K, ...args: Events[K]) {
  listeners.get(type)?.forEach((fn) => (fn as Listener<K>)(...args));
}

export const listenerCount = () => [...listeners.values()].reduce((n, set) => n + set.size, 0);

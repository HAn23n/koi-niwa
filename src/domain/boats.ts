/** Paper boats: set afloat from the near bank, carried by the wind, gone after a couple of minutes. */
import { found } from '@/domain/book';
import { cam, fromPlayer } from '@/domain/camera';
import { place } from '@/domain/place';
import { NO_ROOM, clearance, openWater, runsAground } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { ripple, world } from '@/domain/world';
import { clamp, rand } from '@/shared/math';
import { toWorld } from '@/shared/projection';

export interface Boat {
  x: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  age: number;
  color: number;
}

export const MAX_BOATS = 5;
const LIFE = 120;
/** However often it is pushed; a paper boat is no speedboat. */
const TOP_SPEED = 0.18;
export const boats: Boat[] = [];
let made = 0;

export function releaseBoat() {
  const mine = place.kind === 'mine',
    water = mine ? openWater() : null;
  if (water && water.r < NO_ROOM) return;
  const aside = rand(-80, 80);
  // On the plot: from the player's side of the open water, and away from them, wherever they look from.
  const [x, z] = water
    ? fromPlayer(water.x, water.z, (aside / 80) * 0.2 * water.r, -0.6 * water.r)
    : toWorld(760 + aside, 940);
  if (boats.length >= MAX_BOATS) boats.shift();
  let vx = rand(-0.04, 0.04),
    vz = -rand(0.07, 0.11);
  if (mine) [vx, vz] = fromPlayer(0, 0, vx, -vz);
  const yaw = rand(-2.2, -0.9) - (mine ? cam.yaw : 0);
  boats.push({ x, z, vx, vz, yaw, age: 0, color: made++ % 4 });
  ripple(x, z, 0.06, -0.03);
  found('boat');
}

/** A tap pushes a boat away from the finger. */
export function pushBoat(b: Boat, fromX: number, fromZ: number) {
  const dx = b.x - fromX,
    dz = b.z - fromZ,
    d = Math.hypot(dx, dz) || 1;
  b.vx += (dx / d) * 0.16;
  b.vz += (dz / d) * 0.16;
  const slow = Math.min(1, TOP_SPEED / (Math.hypot(b.vx, b.vz) || 1));
  b.vx *= slow;
  b.vz *= slow;
  ripple(fromX, fromZ, 0.04, -0.025);
}

/** How high a boat floats: it rises onto the water and sinks at the end of its life. */
export const boatLift = (b: Boat) => clamp(b.age * 3, 0, 1) * clamp((LIFE - b.age) / 4, 0, 1);

export function stepBoats(dt: number) {
  for (const b of boats) {
    b.age += dt;
    const wind = 0.02 * settings.wind;
    b.vx += (wind - b.vx) * (1 - Math.exp(-dt * 0.35));
    b.vz += (Math.sin(world.time * 0.21 + b.color * 2) * 0.02 - b.vz) * (1 - Math.exp(-dt * 0.2));
    // Near a bank, the rock or the gate, drift back towards open water.
    const free = clearance(b.x, b.z);
    if (free < 0.18) {
      const e = 0.05,
        gx = clearance(b.x + e, b.z) - clearance(b.x - e, b.z),
        gz = clearance(b.x, b.z + e) - clearance(b.x, b.z - e),
        g = Math.hypot(gx, gz) || 1;
      b.vx += (gx / g) * dt * 0.25;
      b.vz += (gz / g) * dt * 0.25;
      // The bow touches: it goes no further, however hard it is pushed.
      const outward = (b.vx * gx + b.vz * gz) / g;
      if (free < 0.06 && outward < 0) {
        b.vx -= (gx / g) * outward;
        b.vz -= (gz / g) * outward;
      }
    }
    // Boats nudge each other apart rather than sailing through one another.
    for (const o of boats) {
      const d = Math.hypot(b.x - o.x, b.z - o.z);
      if (o === b || d > 0.26 || d < 1e-4) continue;
      b.vx += ((b.x - o.x) / d) * dt * 0.12;
      b.vz += ((b.z - o.z) / d) * dt * 0.12;
    }
    const x = b.x + b.vx * dt,
      z = b.z + b.vz * dt;
    if (runsAground(b, x, z, 0.04)) b.vx = b.vz = 0;
    else {
      b.x = x;
      b.z = z;
    }
    b.yaw += Math.sin(world.time * 0.3 + b.color) * dt * 0.12;
    if (Math.hypot(b.vx, b.vz) > 0.04 && Math.random() < dt * 4) ripple(b.x, b.z, 0.025, 0.004);
  }
  for (let i = boats.length - 1; i >= 0; i--) if (boats[i].age > LIFE) boats.splice(i, 1);
}

/** Where the player looks in their own garden: a point of the plot, seen from some height and any side. */
import { PLOT } from '@/domain/garden/cells';
import { world } from '@/domain/world';
import { clamp } from '@/shared/math';
import { CAM_PITCH } from '@/shared/projection';

const LOWEST = 3,
  HIGHEST = 8;
/** Below this the camera has arrived. */
const ARRIVED = 0.0008;

const START = { x: PLOT[0] + PLOT[2] / 2, z: PLOT[1] + PLOT[3] / 2, height: 5, goalHeight: 5, yaw: 0, goalYaw: 0 };
export const orbit = { ...START };
export const resetOrbit = () => void Object.assign(orbit, START);

/** Turns by any angle, in radians. `atOnce` follows a finger or the mouse; otherwise it eases. */
export function turnPlot(by: number, atOnce = false) {
  orbit.goalYaw += by;
  if (atOnce) orbit.yaw = orbit.goalYaw;
}

export function zoomPlot(factor: number) {
  orbit.goalHeight = clamp(orbit.goalHeight * factor, LOWEST, HIGHEST);
}

export function moveOrbit(x: number, z: number) {
  orbit.x = clamp(x, PLOT[0], PLOT[0] + PLOT[2]);
  orbit.z = clamp(z, PLOT[1], PLOT[1] + PLOT[3]);
}

const last = { ...START };
/** Eases towards the goals. True when the pose changed since the last call, also by hand. */
export function stepOrbit(dt: number) {
  const k = world.reducedMotion ? 1 : 1 - Math.exp(-6 * dt),
    ease = (from: number, to: number) => (Math.abs(to - from) < ARRIVED ? to : from + (to - from) * k);
  orbit.yaw = ease(orbit.yaw, orbit.goalYaw);
  orbit.height = ease(orbit.height, orbit.goalHeight);
  const moved = orbit.x !== last.x || orbit.z !== last.z || orbit.yaw !== last.yaw || orbit.height !== last.height;
  Object.assign(last, orbit);
  return moved;
}

/** The camera for this view: behind the point it looks at, always at the same slope. */
export function orbitPose() {
  const { x, z, yaw, height } = orbit,
    back = height / Math.tan(CAM_PITCH);
  return { p: [x + Math.sin(yaw) * back, height, z + Math.cos(yaw) * back], yaw };
}

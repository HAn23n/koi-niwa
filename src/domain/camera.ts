/** The live camera: three views, easing between them, and picking points on the water. In the player's own garden it
 * follows the orbit instead. */
import { found } from '@/domain/book';
import { orbitPose, stepOrbit } from '@/domain/garden/orbit';
import { place } from '@/domain/place';
import type { View } from '@/domain/settings';
import { world } from '@/domain/world';
import { emit } from '@/domain/events';
import { FOCAL, IMG_H, IMG_W } from '@/shared/projection';

export const viewport = { rect: [0, 0, 1, 1], panX: 0.44, panY: 0.62, w: 1, h: 1 };

/* The camera in use. The reference camera only places things. */
const VIEWS: Record<View, { p: number[]; a: number }> = {
  pond: { p: [0, 3, 0], a: 0.715 },
  low: { p: [-0.42, 0.4, -1.42], a: 0.135 },
  under: { p: [-0.4, -0.255, -1.98], a: -0.05 },
};

export const cam = {
  p: [...VIEWS.pond.p],
  a: VIEWS.pond.a,
  /** Turn about the upright, in radians; 0 looks along -z. Always 0 in the classic garden. */
  yaw: 0,
  mode: 'pond' as View,
  target: 'pond' as View,
  moved: true,
  fade: 0,
};

const camRay = (px: number, py: number) => {
  const a = (px - IMG_W / 2) / FOCAL,
    b = -(py - IMG_H / 2) / FOCAL,
    q = Math.sin(cam.a),
    c = Math.cos(cam.a),
    s = Math.sin(cam.yaw),
    k = Math.cos(cam.yaw),
    z = -b * q - c;
  return [k * a + s * z, b * c - q, -s * a + k * z];
};

export function camHit(px: number, py: number, h = 0): number[] | null {
  const d = camRay(px, py);
  let t = (h - cam.p[1]) / d[1];
  if (!(t > 0 && t < place.reach)) {
    if (cam.p[1] < 0 && d[1] < 0) t = (-0.5 - cam.p[1]) / d[1];
    else return null;
  }
  return [cam.p[0] + d[0] * t, cam.p[2] + d[2] * t];
}

export function camPix(x: number, y: number, z: number) {
  const dx = x - cam.p[0],
    dz = z - cam.p[2],
    s = Math.sin(cam.yaw),
    k = Math.cos(cam.yaw),
    X = k * dx - s * dz,
    Y = y - cam.p[1],
    Z = s * dx + k * dz,
    q = Math.sin(cam.a),
    c = Math.cos(cam.a),
    yc = Y * c - Z * q,
    zc = -Y * q - Z * c;
  return zc < 0.05 ? [-9e3, -9e3, zc] : [IMG_W / 2 + (FOCAL * X) / zc, IMG_H / 2 - (FOCAL * yc) / zc, zc];
}

export function updateRect() {
  cam.moved = true;
  const ar = viewport.w / viewport.h,
    ia = IMG_W / IMG_H;
  let w = 1,
    h = 1;
  if (ar > ia) h = ia / ar;
  else w = ar / ia;
  const m = 0.004;
  w *= 1 - 2 * m;
  h *= 1 - 2 * m;
  // The orbit pans by moving the camera, so its middle stays the middle of the screen.
  const [panX, panY] = place.kind === 'mine' ? [0.5, 0.5] : [viewport.panX, viewport.panY];
  viewport.rect = [m + (1 - 2 * m - w) * panX, m + (1 - 2 * m - h) * panY, w, h];
}

/** Puts the camera where the orbit is. */
export function followOrbit() {
  Object.assign(cam, orbitPose());
  cam.moved = true;
}

export function stepCam(dt: number) {
  if (place.kind === 'mine') {
    if (stepOrbit(dt)) followOrbit();
    return;
  }
  if (cam.fade > 0) {
    cam.fade -= dt;
    if (cam.fade <= 0) {
      snapTo(cam.target);
      emit('veil', false);
    }
  }
  const v = VIEWS[cam.mode];
  if (cam.mode === 'under') {
    cam.p = [
      v.p[0] + Math.sin(world.time * 0.11) * 0.16,
      v.p[1] + Math.sin(world.time * 0.23) * 0.022,
      v.p[2] + Math.sin(world.time * 0.07) * 0.08,
    ];
    cam.a = v.a + Math.sin(world.time * 0.17) * 0.02;
    return;
  }
  let m = 0;
  const k = 1 - Math.exp(-dt * 2.3);
  for (let i = 0; i < 3; i++) {
    const d = v.p[i] - cam.p[i];
    cam.p[i] += d * k;
    m += Math.abs(d);
  }
  const d = v.a - cam.a;
  cam.a += d * k;
  if (m + Math.abs(d) > 0.0008) cam.moved = true;
}

function snapTo(mode: View) {
  cam.mode = mode;
  cam.p = [...VIEWS[mode].p];
  cam.a = VIEWS[mode].a;
  cam.yaw = 0;
  cam.moved = true;
  if (place.kind === 'mine') followOrbit();
}

/** The point `ahead` metres further from the player than (x, z), and `aside` metres to their right. */
export function fromPlayer(x: number, z: number, aside: number, ahead: number) {
  const s = Math.sin(cam.yaw),
    k = Math.cos(cam.yaw);
  return [x + k * aside - s * ahead, z - s * aside - k * ahead];
}

/** How far left or right a sound at (x, z) is heard. The classic camera always looks along -z. */
export const heardAt = (x: number, z: number) =>
  place.kind === 'mine' ? Math.cos(cam.yaw) * (x - cam.p[0]) - Math.sin(cam.yaw) * (z - cam.p[2]) : x;

/** Changes view. Going under water, or coming up, is hidden behind a short fade. */
export function setView(mode: View, now = false) {
  if (cam.target === mode && !now) return;
  const cross = mode === 'under' || cam.mode === 'under';
  cam.target = mode;
  if (mode === 'under') found('dive');
  if (now) snapTo(mode);
  else if (!cross) {
    cam.mode = mode;
    cam.moved = true;
  } else {
    cam.fade = 0.38;
    emit('veil', true);
  }
}

/** Screen point (CSS pixels) to a pixel of the reference frame. */
export const screenToFrame = (sx: number, sy: number) => [
  (viewport.rect[0] + (sx / viewport.w) * viewport.rect[2]) * IMG_W,
  (viewport.rect[1] + (sy / viewport.h) * viewport.rect[3]) * IMG_H,
];

/** The line of sight through a screen point (CSS pixels), for picking things that stand above the water. */
export const rayAt = (sx: number, sy: number) => {
  const [px, py] = screenToFrame(sx, sy);
  return { from: [...cam.p], way: camRay(px, py) };
};

/** World point to CSS pixels. */
export function worldToScreen(x: number, y: number, z: number) {
  const q = camPix(x, y, z);
  return [
    ((q[0] / IMG_W - viewport.rect[0]) / viewport.rect[2]) * viewport.w,
    ((q[1] / IMG_H - viewport.rect[1]) / viewport.rect[3]) * viewport.h,
  ];
}

/** Whether any part of a box may be in view. `mirror` asks for its reflection in the water. */
export function inView(min: readonly number[], max: readonly number[], mirror = false) {
  const { rect } = viewport,
    left = rect[0] * IMG_W,
    right = (rect[0] + rect[2]) * IMG_W,
    top = rect[1] * IMG_H,
    bottom = (rect[1] + rect[3]) * IMG_H;
  let west = true,
    east = true,
    above = true,
    below = true;
  for (let i = 0; i < 8; i++) {
    const y = i & 2 ? max[1] : min[1],
      q = camPix(i & 1 ? max[0] : min[0], mirror ? -y : y, i & 4 ? max[2] : min[2]);
    // Behind the camera: the projection says nothing useful, so play safe.
    if (q[2] < 0.05) return true;
    west &&= q[0] < left;
    east &&= q[0] > right;
    above &&= q[1] < top;
    below &&= q[1] > bottom;
  }
  return !(west || east || above || below);
}

/** What a tap means: pet the cat, read a wish, wake the turtle, startle the frog, or feed the fish. */
import { CAT_POS, cat, catPaw, catTap } from '@/domain/animals/cat';
import { ducks, ducksOut, quack } from '@/domain/animals/ducks';
import { frog, frogJump } from '@/domain/animals/frog';
import { RABBIT_SPOT, rabbit, rabbitTap } from '@/domain/animals/rabbit';
import { turtle, turtleTap } from '@/domain/animals/turtle';
import { boats, pushBoat } from '@/domain/boats';
import { cam, camHit, followOrbit, screenToFrame, updateRect, viewport, worldToScreen } from '@/domain/camera';
import { pond } from '@/domain/fish';
import { moveOrbit, orbit } from '@/domain/garden/orbit';
import { place } from '@/domain/place';
import { DECK_Y, basinAt, onDeck, shoreDist } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { wishes } from '@/domain/wishes';
import { ripple } from '@/domain/world';
import { emit } from '@/domain/events';
import { TAU, clamp, rand } from '@/shared/math';

const HANDFUL = 6,
  MOST_FOOD = 30;

export function tap(cx: number, cy: number) {
  const [px, py] = screenToFrame(cx, cy),
    W_ = camHit(px, py);
  const near = (p: readonly number[], k: number) => {
    const q = worldToScreen(p[0], p[1], p[2]);
    return Math.hypot(q[0] - cx, q[1] - cy) < k;
  };
  if (cam.mode !== 'under') {
    if (cat.a > 0.6 && near([CAT_POS[0] - 0.05, CAT_POS[1] + 0.1, CAT_POS[2] + 0.05], 54)) {
      catTap();
      return;
    }
    const wt = wishes.find((w) => near([w.x, 0.1, w.z], 36));
    if (wt) {
      wt.show = 6;
      return;
    }
    if (
      settings.turtle &&
      settings.theme !== 'winter' &&
      (turtle.st === 'bask' || turtle.st === 'hide') &&
      near(turtle.p, 38)
    ) {
      turtleTap();
      return;
    }
    if (frog.st === 'sit' && near(frog.p, 30)) {
      frogJump();
      return;
    }
    if (rabbit.st === 'sit' && near([RABBIT_SPOT[0], RABBIT_SPOT[1] + 0.06, RABBIT_SPOT[2]], 38)) {
      rabbitTap();
      return;
    }
    const boat = boats.find((b) => near([b.x, 0.05, b.z], 34));
    if (boat && W_) {
      pushBoat(boat, W_[0], W_[1]);
      return;
    }
    if (ducksOut() && ducks.some((d) => near([d.x, 0.07, d.z], 30))) {
      quack();
      return;
    }
    const D_ = camHit(px, py, DECK_Y);
    if (D_ && onDeck(D_[0], D_[1])) return;
  }
  if (!W_) return;
  const [x, z] = W_;
  if (shoreDist(x, z) < 0.05 || Math.hypot(x - cam.p[0], z - cam.p[2]) > place.reach / 2) return;
  ripple(x, z, 0.055, -0.05);
  emit('plop', x, 0.16);
  if (cat.a > 0.9 && cat.ds === 0) {
    const w = catPaw();
    if (Math.hypot(w[0] - x, w[2] - z) < 0.75) cat.t = Math.min(cat.t, 0.7);
  }
  // Food nobody eats in another pond makes room for this.
  const here = basinAt(x, z);
  while (pond.pellets.length > MOST_FOOD - HANDFUL) {
    const old = pond.pellets.findIndex((p) => basinAt(p.x, p.z) !== here);
    if (old < 0) break;
    pond.pellets.splice(old, 1);
  }
  for (let k = 0; k < HANDFUL && pond.pellets.length < MOST_FOOD; k++) {
    const a = rand(0, TAU),
      r = rand(0.02, 0.17);
    pond.pellets.push({ x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, h: rand(0.05, 0.22), v: 0, t: 22 });
  }
}

/** The mouse resting over the water: fish that know the player come to look. */
export function hover(sx: number, sy: number) {
  const [px, py] = screenToFrame(sx, sy),
    hit = camHit(px, py);
  if (!hit || shoreDist(hit[0], hit[1]) < 0.1) {
    hoverEnd();
    return;
  }
  if (!pond.hover || Math.hypot(pond.hover[0] - hit[0], pond.hover[1] - hit[1]) > 0.25) pond.hoverTime = 0;
  pond.hover = hit;
}

export function hoverEnd() {
  pond.hover = null;
  pond.hoverTime = 0;
}

/** Drags the framing, when the window shows only part of the garden. */
export function pan(startX: number, startY: number, dx: number, dy: number) {
  const { rect, w, h } = viewport,
    fx = 1 - rect[2],
    fy = 1 - rect[3];
  if (fx > 0.02) viewport.panX = clamp(startX - ((dx / w) * rect[2]) / fx, 0, 1);
  if (fy > 0.02) viewport.panY = clamp(startY - ((dy / h) * rect[3]) / fy, 0, 1);
  updateRect();
}

/** The ground of the plot under a point of the screen. */
export const plotPoint = (sx: number, sy: number) => {
  const [px, py] = screenToFrame(sx, sy);
  return camHit(px, py);
};

/** Drags the plot: brings the ground that was grabbed back under the pointer. */
export function dragPlot(grabbed: number[], sx: number, sy: number) {
  const now = plotPoint(sx, sy);
  if (!now) return;
  moveOrbit(orbit.x + grabbed[0] - now[0], orbit.z + grabbed[1] - now[1]);
  followOrbit();
}

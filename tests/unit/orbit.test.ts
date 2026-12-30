import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cam, setView, stepCam, updateRect, viewport, worldToScreen } from '@/domain/camera';
import { moveOrbit, orbit, resetOrbit, turnPlot, zoomPlot } from '@/domain/garden/orbit';
import { closePlot, openPlot } from '@/domain/garden/plot';
import { dragPlot, plotPoint } from '@/domain/interactions';
import { world } from '@/domain/world';

beforeEach(() => {
  openPlot();
  resetOrbit();
  setView('pond', true);
});
afterEach(() => {
  world.reducedMotion = false;
  closePlot();
  setView('pond', true);
});
const settle = () => {
  for (let i = 0; i < 300; i++) stepCam(1 / 60);
};

describe.each([
  [1920, 1080],
  [390, 844],
  [844, 390],
])('in a window of %i x %i', (w, h) => {
  beforeEach(() => {
    Object.assign(viewport, { w, h, panX: 0.5, panY: 0.5 });
    updateRect();
  });
  it.each([0, 0.4, 1.3, 2.5, 4, 5.9])('looks at the same place turned by %f', (angle) => {
    moveOrbit(3, -5);
    turnPlot(angle);
    settle();
    const [x, z] = plotPoint(w / 2, h / 2)!;
    expect(x).toBeCloseTo(3, 2);
    expect(z).toBeCloseTo(-5, 2);
  });
  it.each([0, 0.4, 1.3, 2.5, 4, 5.9])('finds a point again turned by %f', (angle) => {
    turnPlot(angle);
    settle();
    const [sx, sy] = worldToScreen(0.4, 0, -2.6),
      hit = plotPoint(sx, sy)!;
    expect(hit[0]).toBeCloseTo(0.4, 4);
    expect(hit[1]).toBeCloseTo(-2.6, 4);
  });
  it('drags the ground along with the pointer', () => {
    turnPlot(0.7);
    settle();
    const grabbed = plotPoint(w / 2, h / 2)!;
    dragPlot(grabbed, w / 2 + 40, h / 2 + 25);
    const now = plotPoint(w / 2 + 40, h / 2 + 25)!;
    expect(now[0]).toBeCloseTo(grabbed[0], 3);
    expect(now[1]).toBeCloseTo(grabbed[1], 3);
  });
});
it('stays over the plot and within its zoom', () => {
  moveOrbit(99, -99);
  expect([orbit.x, orbit.z]).toEqual([8, -9]);
  zoomPlot(100);
  expect(orbit.goalHeight).toBe(8);
  zoomPlot(0.001);
  expect(orbit.goalHeight).toBe(3);
});
it('turns on past a full circle', () => {
  for (let i = 0; i < 9; i++) turnPlot(Math.PI / 4);
  settle();
  expect(orbit.yaw).toBeCloseTo((9 * Math.PI) / 4, 3);
});
it('follows the hand without easing', () => {
  turnPlot(0.3, true);
  expect([orbit.yaw, orbit.goalYaw]).toEqual([0.3, 0.3]);
});
it('rests when nothing moves', () => {
  settle();
  cam.moved = false;
  stepCam(1 / 60);
  expect(cam.moved).toBe(false);
});
it('leaves the classic camera alone', () => {
  closePlot();
  setView('pond', true);
  expect(cam).toMatchObject({ p: [0, 3, 0], a: 0.715, yaw: 0 });
});
it('jumps instead of gliding when motion is unwelcome', () => {
  world.reducedMotion = true;
  turnPlot(1);
  zoomPlot(1.2);
  stepCam(1 / 60);
  expect([cam.yaw, cam.p[1]]).toEqual([1, 6]);
});

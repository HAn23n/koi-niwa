/** Mouse and fingers on the player's own garden while nobody builds. */
import { pair, perform, twoFingers } from '../support/gesture';
import { expect, test } from '../support/pond';

test('fingers that spread zoom in, and feed nobody', async ({ page }) => {
  const { after, pellets } = await perform(page, twoFingers(pair(100, 0), pair(200, 0)));
  expect(after.goalHeight).toBe(3);
  expect(after.goalYaw).toBeCloseTo(0);
  expect(pellets).toBe(0);
});

test('fingers that twist clockwise turn the garden with them', async ({ page }) => {
  const { after, pellets } = await perform(page, twoFingers(pair(200, 170), pair(200, 200)));
  expect(after.yaw).toBeCloseTo(Math.PI / 6, 2);
  expect(after.goalHeight).toBeCloseTo(5, 0);
  expect(pellets).toBe(0);
});

test('one finger drags the garden, and feeds nobody', async ({ page }) => {
  const { before, after, pellets } = await perform(page, [
    ['down', 1, 480, 270],
    ['move', 1, 540, 270],
    ['up', 1, 540, 270],
  ]);
  expect(after.x).toBeLessThan(before.x - 0.2);
  expect(after.z).toBeCloseTo(before.z, 5);
  expect(pellets).toBe(0);
});

test('a finger left on the screen after a pinch drags on without a jump', async ({ page }) => {
  const [a, b] = pair(200, 0);
  const { before, after, pellets } = await perform(page, [
    ['down', 1, ...a],
    ['down', 2, ...b],
    ['up', 1, ...a],
    ['move', 2, b[0], b[1]],
    ['up', 2, ...b],
  ]);
  expect([after.x, after.z]).toEqual([expect.closeTo(before.x, 5), expect.closeTo(before.z, 5)]);
  expect(pellets).toBe(0);
});

test('a tap in the middle feeds the fish there', async ({ page }) => {
  const { before, after, pellets } = await perform(page, [
    ['down', 1, 480, 270],
    ['up', 1, 482, 271],
  ]);
  expect(pellets).toBeGreaterThan(0);
  expect(after).toEqual(before);
});

test('the wheel zooms out', async ({ page }) => {
  const { after } = await perform(page, [], 100);
  expect(after.goalHeight).toBeGreaterThan(5);
});

test('the right button turns the garden, and opens no menu', async ({ page }) => {
  const { before, after, pellets, menuStopped } = await perform(page, [
    ['down', 1, 400, 270, 2],
    ['move', 1, 500, 270, 2],
    ['up', 1, 500, 270, 2],
  ]);
  expect(after.yaw).toBeCloseTo(-0.6);
  expect([after.x, after.z]).toEqual([before.x, before.z]);
  expect(pellets).toBe(0);
  expect(menuStopped).toBe(true);
});

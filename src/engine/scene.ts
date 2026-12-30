/** Draws the garden: the ground everyone shares, what the season or the player adds, and the few parts that move. */
import { inView } from '@/domain/camera';
import { CATALOG } from '@/domain/garden/catalog';
import { edit } from '@/domain/garden/editor';
import { type Item, type Layout, itemBox, itemCentre, itemY } from '@/domain/garden/layout';
import { garden } from '@/domain/garden/plot';
import { same } from '@/domain/garden/rules';
import { place } from '@/domain/place';
import { graphics } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { type Program, gl } from '@/engine/gpu';
import type { Slice } from '@/engine/layers';
import { binCount, drawBin, drawLeaves, fillGaps, drawMesh, type LeafBatch, type Mesh } from '@/engine/mesh';
import { leafProgram } from '@/engine/shaders/leaves';
import { solidProgram } from '@/engine/shaders/solid';
import { shadow } from '@/engine/shadow';
import { bindProgram } from '@/engine/uniforms';
import { fallingBatch, petalFallBatch } from '@/scenes/actors/fallingLeaves';
import { ink, lampMesh } from '@/scenes/actors/lamps';
import { shishiMesh } from '@/scenes/actors/shishi';
import { corner } from '@/scenes/corner';
import { decor } from '@/scenes/decor';
import { gardenBase } from '@/scenes/ground';
import { type ItemModel, itemModel } from '@/scenes/items';
import { plotScene } from '@/scenes/plot';
import { props } from '@/scenes/props';
import { currentSeason } from '@/scenes/seasons';

/** 0 = picture, 1 = shadow map, 2 = reflection. */
export type Pass = 0 | 1 | 2;

function solidMeshes(): Mesh[] {
  if (place.kind === 'mine') return [plotScene().ground];
  const d = decor(),
    meshes = [gardenBase().mesh, corner().wood, ...currentSeason().meshes()];
  if (settings.turtle) meshes.push(d.rock);
  if (settings.torii) meshes.push(props().torii);
  if (settings.snowman && settings.theme === 'winter') meshes.push(props().snowman[settings.torii ? 1 : 0]);
  if (settings.waterfall) meshes.push(props().rocks);
  if (settings.toro) meshes.push(d.toro);
  if (settings.glowShroom) meshes.push(d.mushrooms);
  return meshes;
}

/** The shadow map always gets every leaf; the reflection makes do with half. */
const leafShare = (pass: Pass, some = 1) => (pass === 1 ? 1 : graphics.leaves * (pass === 2 ? 0.5 : 1) * some);

/** Every batch of leaves of the classic garden with the share of it to draw. */
function leafParts(pass: Pass, some = 1): { batch: LeafBatch; share: number; grow: number }[] {
  if (place.kind === 'mine') return [];
  const share = leafShare(pass, some),
    grow = fillGaps(share),
    g = gardenBase(),
    kit = currentSeason(),
    bloom = Math.min(1, share * 1.15);
  const parts = [
    { batch: g.shrubs, share, grow },
    { batch: g.grass, share: 1, grow: 1 },
    { batch: corner().leaves, share, grow },
  ];
  if (!(settings.toro || settings.shishi)) parts.push({ batch: g.decorShrubs, share: 1, grow: 1 });
  if (kit.canopy) parts.push({ batch: kit.canopy, share: bloom * settings.bloom, grow: fillGaps(bloom) });
  if (kit.litter && pass !== 1 && settings.carpet > 0.01)
    parts.push({ batch: kit.litter, share: settings.carpet * share, grow: 1 });
  if (kit.broadLeaves) parts.push({ batch: kit.broadLeaves, share: 1, grow: 1 });
  return parts;
}

/** Solid things first, then leaves: changing the program costs more than anything else here. */
const PARTS = ['solid', 'leaves', 'petals'] as const;
/** A part of a model, or null when it has none now: petals are gone in winter, a snowman the rest of the year. While the
 * player builds it is there, or its cells would be taken by nothing. */
const partOf = (id: Item['id'], part: keyof ItemModel) =>
  (settings.theme === 'winter' ? part === 'petals' : CATALOG[id].winterOnly && !edit.on) ? null : itemModel(id)[part];

/** How far a model may reach beyond its cells. */
const OVERHANG = 0.12;
let standing: { item: Item; y: number; min: number[]; max: number[] }[] = [],
  standingIn: Layout | null = null;
/** The items of the open garden, with their places kept: working one out reads all the water of the plot. One that was
 * picked up is left out. */
function placedItems() {
  if (place.kind !== 'mine') return [];
  const { layout } = garden;
  if (standingIn !== layout) {
    standingIn = layout;
    standing = layout.items.map((item) => {
      const { min, max } = itemBox(layout, item);
      return {
        item,
        y: min[1],
        min: [min[0] - OVERHANG, min[1], min[2] - OVERHANG],
        max: [max[0] + OVERHANG, max[1], max[2] + OVERHANG],
      };
    });
  }
  const { on, lifted } = edit;
  return on && lifted ? standing.filter(({ item }) => !same(item, lifted)) : standing;
}

/** The still garden as pieces that can be drawn in different frames. What is out of view is left out.
 * `some` is the share of the leaves to make do with, each a little bigger. */
export function gardenSlices(pass: 0 | 2, some = 1): Slice[] {
  const slices: Slice[] = [
    {
      weight: solidMeshes().reduce((n, m) => n + m.cnt / 3, 0),
      draw() {
        startSolid(pass, shadow.tex);
        solidMeshes().forEach(drawMesh);
      },
    },
  ];
  const seen = placedItems().filter(({ min, max }) => inView(min, max, pass === 2)),
    share = leafShare(pass, some),
    grow = fillGaps(share);
  for (const part of PARTS)
    for (const { item, y } of seen) {
      const model = partOf(item.id, part);
      if (!model) continue;
      slices.push({
        weight: ((model.cnt / 3) * ('bins' in model ? model.n * share : 1)) | 0,
        draw: () => drawPlaced(pass, item, y, part, share, grow),
      });
    }
  for (const { batch, share, grow } of leafParts(pass, some))
    for (const bin of batch.bins) {
      if (!binCount(bin, share) || !inView(bin.min, bin.max, pass === 2)) continue;
      slices.push({
        weight: (binCount(bin, share) * batch.cnt) / 3,
        draw() {
          startLeaves(pass, shadow.tex);
          drawBin(batch, bin, share, grow);
        },
      });
    }
  return slices;
}

/** Everything that throws a lasting shadow. */
export function drawShadowCasters() {
  startSolid(1, shadow.dummy);
  solidMeshes().forEach(drawMesh);
  if (settings.shishi && shishiMesh.cnt) drawMesh(shishiMesh);
  for (const part of PARTS) for (const { item, y } of placedItems()) drawPlaced(1, item, y, part);
  startLeaves(1, shadow.dummy);
  for (const { batch, share, grow } of leafParts(1)) for (const bin of batch.bins) drawBin(batch, bin, share, grow);
  endScene();
}

/** Cosine and sine for each turn. The front of an item looks to +z, +x, -z, -x. */
const TURNS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

/** Draws one part of an item where it stands, at height `y`. The only thing that moves what is drawn. */
export function drawPlaced(pass: Pass, item: Item, y: number, part: keyof ItemModel, share = 1, grow = 1) {
  const model = partOf(item.id, part);
  if (!model) return;
  const leafy = 'bins' in model,
    { u } = leafy ? leafProgram : solidProgram,
    [x, z] = itemCentre(item),
    [cos, sin] = TURNS[item.turn];
  (leafy ? startLeaves : startSolid)(pass, pass === 1 ? shadow.dummy : shadow.tex);
  gl.uniform3f(u.uAt, x, y, z);
  gl.uniform2f(u.uTurn, cos, sin);
  if (leafy) for (const bin of model.bins) drawBin(model, bin, share, grow);
  else drawMesh(model);
  // The program stays in use, and what it draws next has not moved.
  gl.uniform3f(u.uAt, 0, 0, 0);
  gl.uniform2f(u.uTurn, 1, 0);
}

/** A part of what the player holds, where it would stand. It throws no shadow. */
function drawHeld(pass: 0 | 2, part: keyof ItemModel) {
  const { on, held } = edit;
  if (!on || !held) return;
  const share = leafShare(pass);
  drawPlaced(pass, held, itemY(garden.layout, held), part, share, fillGaps(share));
}

/** The parts of the garden that move every frame: bamboo, lamps, falling leaves, and what the player holds. */
export function drawMovingScenery(pass: 0 | 2) {
  startSolid(pass, shadow.tex);
  if (settings.shishi && shishiMesh.cnt) drawMesh(shishiMesh);
  if (lampMesh.cnt) drawMesh(lampMesh);
  if (settings.waterfall) drawMesh(props().water);
  drawHeld(pass, 'solid');
  startLeaves(pass, shadow.tex);
  drawLeaves(fallingBatch);
  drawLeaves(petalFallBatch);
  drawHeld(pass, 'leaves');
  drawHeld(pass, 'petals');
  endScene();
}

let inUse: Program | null = null;

/** The solid program, ready for a pass. */
export function startSolid(pass: Pass, shadowTex: WebGLTexture) {
  if (inUse === solidProgram) return;
  start(solidProgram, pass, shadowTex);
  gl.activeTexture(gl.TEXTURE6);
  gl.bindTexture(gl.TEXTURE_2D, ink.tex);
  gl.uniform1i(solidProgram.u.uInk, 6);
}

function startLeaves(pass: Pass, shadowTex: WebGLTexture) {
  if (inUse !== leafProgram) start(leafProgram, pass, shadowTex);
}

function start(p: Program, pass: Pass, shadowTex: WebGLTexture) {
  inUse = p;
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.CULL_FACE);
  bindProgram(p);
  gl.uniform1i(p.u.uMode, pass);
  gl.uniformMatrix4fv(p.u.uSMm, false, shadow.matrix);
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  gl.uniform1i(p.u.uSM, 7);
}

/** Must follow the last scenery of a buffer, before other programs run. */
export function endScene() {
  inUse = null;
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, null);
}

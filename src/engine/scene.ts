/** Draws the garden: the ground everyone shares, what the season adds, and the few parts that move. */
import { inView } from '@/domain/camera';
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

/** Every batch of leaves with the share of it to draw. */
function leafParts(pass: Pass, hurry = false): { batch: LeafBatch; share: number; grow: number }[] {
  // The shadow map always gets every leaf; the reflection makes do with half.
  const share = pass === 1 ? 1 : graphics.leaves * (pass === 2 ? 0.5 : 1) * (hurry ? 0.5 : 1),
    grow = fillGaps(share);
  if (place.kind === 'mine') return plotScene().plants.map((batch) => ({ batch, share, grow }));
  const g = gardenBase(),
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

/** The still garden as pieces that can be drawn in different frames. What is out of view is left out.
 * In a hurry it makes do with half the leaves, each a little bigger. */
export function gardenSlices(pass: 0 | 2, hurry = false): Slice[] {
  const slices: Slice[] = [
    {
      weight: solidMeshes().reduce((n, m) => n + m.cnt / 3, 0),
      draw() {
        startSolid(pass, shadow.tex);
        solidMeshes().forEach(drawMesh);
      },
    },
  ];
  for (const { batch, share, grow } of leafParts(pass, hurry))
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
  startLeaves(1, shadow.dummy);
  for (const { batch, share, grow } of leafParts(1)) for (const bin of batch.bins) drawBin(batch, bin, share, grow);
  endScene();
}

/** The parts of the garden that move every frame: bamboo, lamps and falling leaves. */
export function drawMovingScenery(pass: 0 | 2) {
  startSolid(pass, shadow.tex);
  if (settings.shishi && shishiMesh.cnt) drawMesh(shishiMesh);
  if (lampMesh.cnt) drawMesh(lampMesh);
  if (settings.waterfall) drawMesh(props().water);
  startLeaves(pass, shadow.tex);
  drawLeaves(fallingBatch);
  drawLeaves(petalFallBatch);
  endScene();
}

let inUse: Program | null = null;

/** The solid program, ready for a pass. */
export function startSolid(pass: Pass, shadowTex: WebGLTexture) {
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

/** Draws the garden: the ground everyone shares, then what the current season adds. */
import { TIERS, quality } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { gardenBase } from '@/scenes/ground';
import { type Program, gl } from '@/engine/gpu';
import { drawLeaves, drawLeavesThinned, drawMesh } from '@/engine/mesh';
import { leafProgram } from '@/engine/shaders/leaves';
import { solidProgram } from '@/engine/shaders/solid';
import { shadow } from '@/engine/shadow';
import { bindProgram } from '@/engine/uniforms';
import { fallingBatch, petalFallBatch } from '@/scenes/actors/fallingLeaves';
import { ink, lampMesh } from '@/scenes/actors/lamps';
import { shishiMesh } from '@/scenes/actors/shishi';
import { decor } from '@/scenes/decor';
import { currentSeason } from '@/scenes/seasons';

/** 0 = picture, 1 = shadow map, 2 = reflection. */
export type Pass = 0 | 1 | 2;

export function drawScene(pass: Pass, shadowTex = shadow.tex) {
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.CULL_FACE);
  const kit = currentSeason();

  startPass(solidProgram, pass, shadowTex);
  gl.activeTexture(gl.TEXTURE6);
  gl.bindTexture(gl.TEXTURE_2D, ink.tex);
  gl.uniform1i(solidProgram.u.uInk, 6);
  drawMesh(gardenBase().mesh);
  for (const m of kit.meshes()) drawMesh(m);
  if (settings.turtle) drawMesh(decor().rock);
  if (settings.toro) drawMesh(decor().toro);
  if (settings.glowShroom) drawMesh(decor().mushrooms);
  if (settings.shishi && shishiMesh.cnt) drawMesh(shishiMesh);
  if (pass !== 1 && lampMesh.cnt) drawMesh(lampMesh);

  startPass(leafProgram, pass, shadowTex);
  gl.uniform1f(leafProgram.u.uGrow, 1);
  // The shadow map always gets every leaf; the reflection makes do with half.
  const share = pass === 1 ? 1 : TIERS[quality.tier].leaf * (pass === 2 ? 0.5 : 1);
  drawLeavesThinned(gardenBase().shrubs, share);
  if (!(settings.toro || settings.shishi)) drawLeaves(gardenBase().decorShrubs);
  drawLeaves(gardenBase().grass);
  if (kit.canopy) drawLeavesThinned(kit.canopy, Math.min(1, share * 1.15), (kit.canopy.n * settings.bloom) | 0);
  if (kit.litter && pass !== 1 && settings.carpet > 0.01)
    drawLeaves(kit.litter, (kit.litter.n * settings.carpet * share) | 0);
  if (kit.broadLeaves) drawLeaves(kit.broadLeaves);
  if (pass !== 1) {
    drawLeaves(fallingBatch);
    drawLeaves(petalFallBatch);
  }

  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, null);
}

function startPass(p: Program, pass: Pass, shadowTex: WebGLTexture) {
  bindProgram(p);
  gl.uniform1i(p.u.uMode, pass);
  gl.uniformMatrix4fv(p.u.uSMm, false, shadow.matrix);
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  gl.uniform1i(p.u.uSM, 7);
}

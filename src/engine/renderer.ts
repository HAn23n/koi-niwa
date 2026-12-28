/** Draws one frame. Fish go to one buffer, the garden to another, its reflection to a third; the water joins them. */
import type { Program, Target } from '@/engine/gpu';
import { cat } from '@/domain/animals/cat';
import { turtleSwimming } from '@/domain/animals/turtle';
import { cam } from '@/domain/camera';
import { fish, pond } from '@/domain/fish';
import { TIERS, quality } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { light, sky } from '@/domain/sky';
import { world } from '@/domain/world';
import { begin, bindTex, gl, quad, resolve } from '@/engine/gpu';
import { drawLeaves, drawMesh } from '@/engine/mesh';
import { drawScene } from '@/engine/scene';
import { actorProgram } from '@/engine/shaders/actors';
import { mainProgram } from '@/engine/shaders/composite';
import { fishProgram } from '@/engine/shaders/fish';
import { leafProgram } from '@/engine/shaders/leaves';
import { solidProgram } from '@/engine/shaders/solid';
import { underProgram } from '@/engine/shaders/underwater';
import { bakeShadow, shadow } from '@/engine/shadow';
import { bindProgram } from '@/engine/uniforms';
import { targets } from '@/engine/viewport';
import { water } from '@/engine/water';
import { buildCat, drawCat } from '@/scenes/actors/cat';
import { buildCrit, drawCrit } from '@/scenes/actors/critters';
import { buildLeaves, fallingBatch, petalFallBatch } from '@/scenes/actors/fallingLeaves';
import { BODY_U, BODY_V, buildFish, fishBody, fishFins } from '@/scenes/actors/fish';
import { buildLamps, drawGlow, ink, sprites } from '@/scenes/actors/lamps';
import { buildLotus, lotusMesh } from '@/scenes/actors/lotus';
import { critters } from '@/scenes/actors/sculpt';
import { buildShi } from '@/scenes/actors/shishi';
import { buildTurtle, drawTurtle, turtleMesh } from '@/scenes/actors/turtle';
import { decor } from '@/scenes/decor';
import { hash } from '@/shared/math';

let frameNo = 0;

const bindAll = (p: Program, textures: Record<string, WebGLTexture>) =>
  Object.entries(textures).forEach(([name, t], unit) => bindTex(p, name, t, unit));

function drawUnder() {
  // The lamps are not in view, but their light is, and it flickers.
  buildLamps();
  buildFish();
  buildLotus();
  if (settings.turtle && settings.theme !== 'winter') buildTurtle();
  gl.disable(gl.CULL_FACE);
  const nB = (fish.length + pond.fry.length) * BODY_U * BODY_V * 6;
  begin(targets.fish);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  if (settings.turtle) {
    bindProgram(solidProgram);
    gl.uniform1i(solidProgram.u.uMode, 0);
    gl.uniformMatrix4fv(solidProgram.u.uSMm, false, shadow.matrix);
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, shadow.tex);
    gl.uniform1i(solidProgram.u.uSM, 7);
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D, ink.tex);
    gl.uniform1i(solidProgram.u.uInk, 6);
    drawMesh(decor().rock);
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }
  bindProgram(fishProgram);
  gl.uniform1i(fishProgram.u.uShadow, 0);
  gl.bindVertexArray(fishBody.vao);
  gl.drawElements(gl.TRIANGLES, nB, gl.UNSIGNED_INT, 0);
  bindProgram(actorProgram);
  gl.uniform1i(actorProgram.u.uShadow, 0);
  bindTex(actorProgram, 'uH', water.tex[water.cur], 0);
  drawMesh(lotusMesh);
  if (settings.turtle && settings.theme !== 'winter' && turtleSwimming()) drawMesh(turtleMesh);
  bindProgram(fishProgram);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  drawMesh(fishFins);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  resolve(targets.fish);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.disable(gl.DEPTH_TEST);
  bindProgram(underProgram);
  bindAll(underProgram, { uFish: targets.fish.t, uH: water.tex[water.cur], uSdf: water.shore });
  gl.bindVertexArray(quad.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  sprites.n = 0;
  const k = 0.35 + 0.65 * Math.max(light.sun[1] * sky.sunFade, 0.12),
    put_ = (x: number, y: number, z: number, s_: number, q: number) =>
      sprites.d.set([x, y, z, s_, 0.55 * q * k, 0.8 * q * k, 0.66 * q * k, -1], sprites.n++ * 8);
  for (let i = 0; i < 70; i++) {
    const h = hash(i, 1),
      g = hash(i, 2);
    put_(
      cam.p[0] - 1.3 + 2.6 * hash(i, 3) + Math.sin(world.time * 0.12 + i) * 0.15,
      -0.52 + 0.48 * ((g + world.time * 0.008 * (h - 0.3) + 9) % 1),
      -2.25 - 2.2 * h + Math.cos(world.time * 0.1 + i) * 0.1,
      0.005 + 0.006 * g,
      0.3,
    );
  }
  for (let i = 0; i < 16; i++) {
    const q = (world.time * 0.16 + hash(i, 7)) % 1,
      x = [-1.25, 0.35, -0.1][i % 3] + Math.sin(world.time * 2 + i) * 0.015;
    put_(x, -0.54 + 0.54 * q, [-3.1, -3.5, -2.75][i % 3], 0.012 + 0.01 * hash(i, 8), 0.75 * Math.min(1, (1 - q) * 6));
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, sprites.vb);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprites.d, 0, sprites.n * 8);
  drawGlow(0, gl.drawingBufferWidth);
}

/** Water height for everything that floats. */
const bindActors = (mode: 0 | 1 | 2) => {
  bindProgram(actorProgram);
  gl.uniform1i(actorProgram.u.uShadow, mode);
  bindTex(actorProgram, 'uH', water.tex[water.cur], 0);
};
const drawBodies = () => {
  gl.bindVertexArray(fishBody.vao);
  gl.drawElements(gl.TRIANGLES, (fish.length + pond.fry.length) * BODY_U * BODY_V * 6, gl.UNSIGNED_INT, 0);
};
const turtleAwake = () => settings.turtle && settings.theme !== 'winter';

/**
 * `full` redraws everything, for a still picture. Otherwise the slower parts take turns, as the quality tier allows;
 * fish and water are always drawn.
 */
export function render(full = true) {
  if (shadow.dirty) bakeShadow();
  if (cam.mode === 'under') {
    drawUnder();
    return;
  }
  const tier = TIERS[quality.tier],
    redraw = full || cam.moved;
  const garden = redraw || frameNo % tier.top === 0,
    reflection = redraw || frameNo % tier.refl === (tier.refl > 1 ? 1 : 0);
  frameNo++;
  cam.moved = false;

  buildFish();
  if (garden) buildActors(full);
  gl.disable(gl.CULL_FACE);
  drawShade();
  if (reflection) drawAbove(targets.refl, 2);
  drawFish();
  if (garden) drawAbove(targets.top, 0);
  drawWater();
}

function buildActors(full: boolean) {
  // Lily pads barely move, so the lower tiers rebuild them now and then.
  if (full || quality.tier === 0 || pond.pellets.length || frameNo % 8 < 2) buildLotus();
  buildLeaves();
  buildCrit();
  buildLamps();
  if (turtleAwake()) buildTurtle();
  if (cat.a > 0.01) buildCat();
  if (settings.shishi) buildShi();
}

/** Soft shadows on the pond bed. */
function drawShade() {
  begin(targets.shade);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  bindProgram(fishProgram);
  gl.uniform1i(fishProgram.u.uShadow, 1);
  drawBodies();
  drawMesh(fishFins);
  bindActors(1);
  drawMesh(lotusMesh);
  drawMesh(critters);
  if (turtleAwake()) drawMesh(turtleMesh);
  bindProgram(leafProgram);
  gl.uniform1f(leafProgram.u.uGrow, 1);
  gl.uniform1i(leafProgram.u.uMode, 3);
  gl.uniformMatrix4fv(leafProgram.u.uSMm, false, shadow.matrix);
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, shadow.tex);
  gl.uniform1i(leafProgram.u.uSM, 7);
  drawLeaves(fallingBatch);
  drawLeaves(petalFallBatch);
}

/** Everything above the water: the picture itself (0), or its mirror image (2). */
function drawAbove(to: Target, pass: 0 | 2) {
  begin(to);
  drawScene(pass);
  bindActors(pass);
  drawMesh(lotusMesh);
  drawCrit();
  if (turtleAwake() && !turtleSwimming()) drawMesh(turtleMesh);
  if (cat.a > 0.01) drawCat(pass === 0);
  drawGlow(pass, to.w);
  resolve(to);
}

/** Fish, and the turtle while it swims. */
function drawFish() {
  begin(targets.fish);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  bindProgram(fishProgram);
  gl.uniform1i(fishProgram.u.uShadow, 0);
  drawBodies();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  drawMesh(fishFins);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  if (turtleAwake() && turtleSwimming()) {
    bindActors(0);
    drawTurtle();
  }
  resolve(targets.fish);
}

/** Joins the buffers into the final picture. */
function drawWater() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.disable(gl.DEPTH_TEST);
  bindProgram(mainProgram);
  bindAll(mainProgram, {
    uScene: targets.top.t,
    uRefl: targets.refl.t,
    uSdf: water.shore,
    uH: water.tex[water.cur],
    uFish: targets.fish.t,
    uShade: targets.shade.t,
  });
  gl.bindVertexArray(quad.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

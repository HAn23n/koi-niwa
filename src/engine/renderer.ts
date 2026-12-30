/** Draws one frame. Fish go to one buffer, the garden to another, its reflection to a third; the water joins them. */
import type { Program, Target } from '@/engine/gpu';
import { cat } from '@/domain/animals/cat';
import { turtleSwimming } from '@/domain/animals/turtle';
import { cam } from '@/domain/camera';
import { edit } from '@/domain/garden/editor';
import { place } from '@/domain/place';
import { graphics } from '@/domain/quality';
import { lotusOn, settings } from '@/domain/settings';
import { light, sky } from '@/domain/sky';
import { world } from '@/domain/world';
import { begin, bindTex, gl, quad, resolve } from '@/engine/gpu';
import { drawLeaves, drawMesh } from '@/engine/mesh';
import { drawGrid } from '@/engine/grid';
import { type Layer, advanceLayers, showLayer } from '@/engine/layers';
import { drawMovingScenery, endScene, gardenSlices, startSolid } from '@/engine/scene';
import { actorProgram } from '@/engine/shaders/actors';
import { mainProgram } from '@/engine/shaders/composite';
import { fishProgram } from '@/engine/shaders/fish';
import { leafProgram } from '@/engine/shaders/leaves';
import { underProgram } from '@/engine/shaders/underwater';
import { bakeShadow, shadow } from '@/engine/shadow';
import { bindProgram, drawAt } from '@/engine/uniforms';
import { detail, fresh, sharpLayers, targets, setDetail } from '@/engine/viewport';
import { water } from '@/engine/water';
import { buildCat, drawCat } from '@/scenes/actors/cat';
import { buildCrit, drawCrit } from '@/scenes/actors/critters';
import { buildLeaves, fallingBatch, petalFallBatch } from '@/scenes/actors/fallingLeaves';
import { buildFish, drawFishBodies, drawFishFins } from '@/scenes/actors/fish';
import { buildLamps, drawGlow, sprites } from '@/scenes/actors/lamps';
import { buildFood, foodMesh, lotusMesh } from '@/scenes/actors/lotus';
import { critters } from '@/scenes/actors/sculpt';
import { buildShi } from '@/scenes/actors/shishi';
import { buildTurtle, drawTurtle, turtleMesh } from '@/scenes/actors/turtle';
import { buildVisitors, drawVisitors } from '@/scenes/actors/visitors';
import { decor } from '@/scenes/decor';
import { hash } from '@/shared/math';

const bindAll = (p: Program, textures: Record<string, WebGLTexture>) =>
  Object.entries(textures).forEach(([name, t], unit) => bindTex(p, name, t, unit));

function drawUnder() {
  // The lamps are not in view, but their light is, and it flickers.
  buildLamps();
  buildFish();
  buildFood();
  if (settings.turtle && settings.theme !== 'winter') buildTurtle();
  gl.disable(gl.CULL_FACE);
  begin(targets.fish);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  if (settings.turtle) {
    startSolid(0, shadow.tex);
    drawMesh(decor().rock);
    endScene();
  }
  bindProgram(fishProgram);
  gl.uniform1i(fishProgram.u.uShadow, 0);
  drawFishBodies();
  bindProgram(actorProgram);
  gl.uniform1i(actorProgram.u.uShadow, 0);
  bindTex(actorProgram, 'uH', water.tex[water.cur], 0);
  drawFloating();
  if (settings.turtle && settings.theme !== 'winter' && turtleSwimming()) drawMesh(turtleMesh);
  bindProgram(fishProgram);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  drawFishFins();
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
const turtleAwake = () => settings.turtle && settings.theme !== 'winter';

/** Lily pads, and food when there is any. */
const drawFloating = () => {
  if (lotusOn()) drawMesh(lotusMesh);
  if (foodMesh.cnt) drawMesh(foodMesh);
};

/** Share of the leaves for every set of buffers: with the small ones the whole garden is drawn in every frame. */
const LEAVES = [1, 0.35, 0.25];
/** Frames since the plot's camera last moved. */
let rested = 0;
/** Frames to wait before the picture turns sharp again: a hand that drags slowly does not move in every frame. */
const REST = 8;
/** From this height the garden in view is large enough to need the smallest buffers. */
const FAR = 6.2;
let share = 1;
const garden = { slices: (pass: 0 | 2) => gardenSlices(pass, share), done: endScene };

/** What the player had picked up in the last frame, and whether they were building. */
let lifted = edit.lifted,
  building = edit.on;

/** `full` draws everything anew, for a still picture. Otherwise the still garden is brought up to date bit by bit. */
export function render(full = true) {
  drawAt();
  // Picking up and putting back changes nothing in the garden, so no event tells of it.
  if (lifted !== edit.lifted || building !== edit.on) shadow.dirty = true;
  ({ lifted, on: building } = edit);
  const changed = shadow.dirty;
  if (changed) bakeShadow();
  if (cam.mode === 'under') {
    drawUnder();
    return;
  }
  // Lightning lights the whole garden at once, so it cannot wait its turn.
  // In new buffers the camera counts as moved, but nobody is moving it.
  const moving = place.kind === 'mine' && cam.moved && !full && !fresh;
  const whole = full || changed || cam.moved || world.flash > 0.02;
  cam.moved = false;
  if (moving) {
    rested = 0;
    setDetail(cam.p[1] > FAR ? 2 : 1);
  } else if (whole) setDetail(0);

  buildFish();
  buildActors();
  gl.disable(gl.CULL_FACE);
  share = LEAVES[moving ? detail : 0];
  if (detail && !moving) sharpen();
  else advanceLayers([targets.garden, targets.mirror], garden, whole);
  drawShade();
  drawAbove(targets.refl, targets.mirror);
  drawFish();
  drawAbove(targets.top, targets.garden);
  drawWater();
}

/** After the camera stopped: grows the sharp garden slice by slice behind the small one, then changes over. */
function sharpen() {
  if (++rested <= REST) return;
  const layers = sharpLayers();
  if (!advanceLayers(layers, garden, false)) return;
  // The versions before these show another view.
  for (const layer of layers) layer.age = layer.span;
  setDetail(0);
}

function buildActors() {
  buildFood();
  buildLeaves();
  buildCrit();
  buildVisitors();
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
  drawFishBodies();
  drawFishFins();
  bindActors(1);
  drawFloating();
  drawMesh(critters);
  drawVisitors();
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

/** Everything above the water, picture or mirror image: the garden as it stands, then all that moves in it. */
function drawAbove(to: Target, layer: Layer) {
  const { pass } = layer;
  begin(to);
  showLayer(layer);
  drawMovingScenery(pass);
  bindActors(pass);
  drawFloating();
  drawCrit();
  drawVisitors(pass === 0 ? graphics.fur : 0);
  if (turtleAwake() && !turtleSwimming()) drawMesh(turtleMesh);
  if (cat.a > 0.01) drawCat(pass === 0 && graphics.fur > 0);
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
  drawFishBodies();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  drawFishFins();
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
  const { page } = targets,
    { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
  if (page) begin(page);
  else {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
  }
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
  drawGrid();
  if (!page) return;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, page.f);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  gl.blitFramebuffer(0, 0, page.w, page.h, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.LINEAR);
}

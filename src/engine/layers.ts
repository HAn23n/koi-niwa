/**
 * The garden hardly moves, yet it is over a million triangles. So it is kept as a layer, with its depth, and the
 * moving things are drawn over it every frame.
 *
 * To let the leaves sway, the layer is drawn again a slice at a time, each slice about the same amount of work, and
 * the picture glides from the last finished version to the next. No frame has to pay for the whole garden.
 */
import { drift } from '@/domain/leaves';
import { graphics, type Sway } from '@/domain/quality';
import { world } from '@/domain/world';
import { bindTex, canvas3D, gl, quad } from '@/engine/gpu';
import { copyProgram } from '@/engine/shaders/copy';
import { drawAt } from '@/engine/uniforms';

export interface Slice {
  /** Triangles, for sharing the work out evenly. */
  weight: number;
  draw(): void;
}
export interface Painter {
  /** What a layer consists of now, for the picture (0) or the reflection (2). */
  slices(pass: 0 | 2): Slice[];
  /** Called after the last slice of a frame. */
  done(): void;
}

interface Version {
  fbo: WebGLFramebuffer;
  color: WebGLTexture;
  depth: WebGLTexture;
}
export interface Layer {
  pass: 0 | 2;
  w: number;
  h: number;
  /** Where slices are drawn, multisampled. */
  work: WebGLFramebuffer;
  versions: [Version, Version];
  /** Which version is the newer one. */
  newest: 0 | 1;
  /** Frames since the newest version was finished, and how many frames the next one takes. */
  age: number;
  span: number;
  free(): void;
}

const texture = (w: number, h: number, depth: boolean) => {
  const t = gl.createTexture()!,
    filter = depth ? gl.NEAREST : gl.LINEAR;
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (depth) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h);
  else gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};

export function createLayer(pass: 0 | 2, w: number, h: number, samples: number): Layer {
  const work = canvas3D(w, h, samples);
  const version = (): Version => {
    const color = texture(w, h, false),
      depth = texture(w, h, true),
      fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    return { fbo, color, depth };
  };
  const versions: [Version, Version] = [version(), version()];
  return {
    pass,
    w,
    h,
    work: work.f,
    versions,
    newest: 0,
    age: 1,
    span: 1,
    free() {
      work.free();
      for (const v of versions) {
        gl.deleteFramebuffer(v.fbo);
        gl.deleteTexture(v.color);
        gl.deleteTexture(v.depth);
      }
    },
  };
}

/** Frames spent on the garden and on its reflection before both start over. */
const FRAMES: Record<Exclude<Sway, 'full'>, [garden: number, mirror: number]> = { smooth: [3, 1], saver: [5, 2] };

/** Shares slices out over `frames` frames, in order, as evenly as they allow. */
export function shareOut(slices: Slice[], frames: number): Slice[][] {
  const total = slices.reduce((sum, s) => sum + s.weight, 0),
    out: Slice[][] = Array.from({ length: frames }, () => []);
  let before = 0;
  for (const s of slices) {
    out[Math.min(frames - 1, Math.floor(((before + s.weight / 2) / (total || 1)) * frames))].push(s);
    before += s.weight;
  }
  return out;
}

let step = 0,
  plan: { layer: Layer; frames: Slice[][] }[] = [],
  time = 0,
  gust = 0;

/**
 * Brings the layers up to date: completely when `whole` is set, otherwise by the next slice. True when a round is
 * complete, so that the newest version of every layer shows the same moment.
 */
export function advanceLayers(layers: Layer[], painter: Painter, whole: boolean): boolean {
  if (whole || graphics.sway === 'full') {
    for (const layer of layers) {
      open(layer, true);
      for (const s of painter.slices(layer.pass)) s.draw();
      painter.done();
      // Nothing to glide from: both versions would show another view.
      finish(layer, 1);
      layer.age = layer.span;
    }
    restartLayers();
    return true;
  }
  const spans = FRAMES[graphics.sway],
    cycle = spans[0] + spans[1];
  if (step === 0) {
    time = world.time;
    gust = drift.gust;
    plan = layers.map((layer, i) => ({ layer, frames: shareOut(painter.slices(layer.pass), spans[i]) }));
  }
  for (const layer of layers) layer.age++;
  let at = step;
  for (const { layer, frames } of plan) {
    if (at >= 0 && at < frames.length) {
      drawAt(time, gust);
      open(layer, at === 0);
      for (const s of frames[at]) s.draw();
      painter.done();
      if (at === frames.length - 1) finish(layer, cycle);
      drawAt();
    }
    at -= frames.length;
  }
  step = (step + 1) % cycle;
  return step === 0;
}

/** Forgets a half-drawn round, for example because the layers were replaced. */
export function restartLayers() {
  step = 0;
  plan = [];
}

function open(layer: Layer, clear: boolean) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, layer.work);
  gl.viewport(0, 0, layer.w, layer.h);
  gl.depthMask(true);
  if (!clear) return;
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}

function finish(layer: Layer, span: number) {
  layer.newest = layer.newest ? 0 : 1;
  layer.age = 0;
  layer.span = span;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, layer.work);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, layer.versions[layer.newest].fbo);
  gl.blitFramebuffer(
    0,
    0,
    layer.w,
    layer.h,
    0,
    0,
    layer.w,
    layer.h,
    gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
    gl.NEAREST,
  );
}

/** Fills the buffer in use with the layer, so things drawn next are hidden behind it where they should be. */
export function showLayer(layer: Layer) {
  const newer = layer.versions[layer.newest],
    older = layer.versions[layer.newest ? 0 : 1];
  gl.useProgram(copyProgram.p);
  bindTex(copyProgram, 'uOld', older.color, 0);
  bindTex(copyProgram, 'uNew', newer.color, 1);
  bindTex(copyProgram, 'uOldDepth', older.depth, 2);
  bindTex(copyProgram, 'uNewDepth', newer.depth, 3);
  gl.uniform1f(copyProgram.u.uMix, Math.min(1, layer.age / layer.span));
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.depthFunc(gl.ALWAYS);
  gl.bindVertexArray(quad.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.depthFunc(gl.LESS);
  // A texture must not stay bound while its layer is written to.
  for (let unit = 0; unit < 4; unit++) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }
}

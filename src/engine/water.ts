/** The water surface: a wave simulation on the GPU that swaps two height maps, and the map of the shore. */
import { place } from '@/domain/place';
import { shoreDist } from '@/domain/pond';
import { drops, world } from '@/domain/world';
import { type Program, bindTex, fbo, gl, gpuReady, quad, register, tex } from '@/engine/gpu';
import { simProgram } from '@/engine/shaders/waves';
import { clamp } from '@/shared/math';

const shoreMap = () => {
  const [w, h] = place.shoreMap,
    [x0, z0, W, H] = place.frame,
    d = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      d[(j * w + i) * 4] = clamp(
        (shoreDist(x0 + ((i + 0.5) / w) * W, z0 + ((j + 0.5) / h) * H) * 0.5 + 0.5) * 255,
        0,
        255,
      );
    }
  return { w, h, d };
};

export const water = register({
  tex: [] as WebGLTexture[],
  fbo: [] as WebGLFramebuffer[],
  shore: null! as WebGLTexture,
  cur: 0,
  /** How far the picture is between the last two steps, so waves move evenly at any frame rate. */
  mix: 1,
  create() {
    this.tex = [0, 1].map(() => tex(place.sim[0], place.sim[1], gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null));
    this.fbo = this.tex.map(fbo);
    const s = shoreMap();
    this.shore = tex(s.w, s.h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, s.d);
    calmWater();
  },
  destroy() {
    for (const t of [...this.tex, this.shore]) gl.deleteTexture(t);
    for (const f of this.fbo) gl.deleteFramebuffer(f);
    this.tex = [];
    this.fbo = [];
  },
});

/** Draws the map of the shore again after the ponds changed. A lost one is made anew in `create`. */
export function reloadShore() {
  if (!gpuReady()) return;
  const { w, h, d } = shoreMap();
  gl.bindTexture(gl.TEXTURE_2D, water.shore);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d);
}

/** Flattens the surface. */
function calmWater() {
  for (const f of water.fbo) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
}

/** What the water covers. Uniforms a program does not have are ignored. */
export function bindFrame(p: Program) {
  gl.uniform4fv(p.u.uGR, place.frame);
  gl.uniform2f(p.u.uSim, 1 / place.sim[0], 1 / place.sim[1]);
  gl.uniform1f(p.u.uFree, place.kind === 'mine' ? 1 : 0);
}

const MAX_DROPS = 24;
const dropData = new Float32Array(MAX_DROPS * 4);

/** One 1/60 s step. Takes up to 24 waiting ripples. */
export function simStep() {
  gl.useProgram(simProgram.p);
  gl.bindVertexArray(quad.vao);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.viewport(0, 0, place.sim[0], place.sim[1]);
  const n = Math.min(MAX_DROPS, drops.length);
  for (let i = 0; i < n; i++) dropData.set(drops[i], i * 4);
  drops.splice(0, n);
  gl.bindFramebuffer(gl.FRAMEBUFFER, water.fbo[1 - water.cur]);
  bindTex(simProgram, 'uH', water.tex[water.cur], 0);
  bindTex(simProgram, 'uSdf', water.shore, 1);
  bindFrame(simProgram);
  gl.uniform1f(simProgram.u.uSpring, place.spring);
  gl.uniform4fv(simProgram.u.uD, dropData);
  gl.uniform1i(simProgram.u.uN, n);
  gl.uniform1f(simProgram.u.uWet, world.wet);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  water.cur = 1 - water.cur;
}

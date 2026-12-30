/** Shadow map of the still garden. The sun barely moves, so it is baked only when the light or the garden changes. */
import { place } from '@/domain/place';
import { settings } from '@/domain/settings';
import { light } from '@/domain/sky';
import { gl, register } from '@/engine/gpu';
import { drawShadowCasters } from '@/engine/scene';
import { buildShi } from '@/scenes/actors/shishi';
import { normalize } from '@/shared/math';

const SIZE = 2048;

function shadowMatrix(L: number[]) {
  const X = normalize([L[1], -L[0], 0]);
  const Y = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]];
  const { center, half: s, depth: h } = place.shadow;
  const shift = (a: number[]) => -(a[0] * center[0] + a[1] * center[1] + a[2] * center[2]);
  return new Float32Array([
    X[0] / s,
    Y[0] / s,
    -L[0] / h,
    0,
    X[1] / s,
    Y[1] / s,
    -L[1] / h,
    0,
    X[2] / s,
    Y[2] / s,
    -L[2] / h,
    0,
    shift(X) / s,
    shift(Y) / s,
    -shift(L) / h,
    1,
  ]);
}

function depthTexture(size: number, filter: number) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  return t;
}

export const shadow = register({
  matrix: new Float32Array(16),
  tex: null! as WebGLTexture,
  /** Bound while baking, because a texture cannot be read and written at once. */
  dummy: null! as WebGLTexture,
  fbo: null! as WebGLFramebuffer,
  dirty: true,
  create() {
    this.tex = depthTexture(SIZE, gl.LINEAR);
    this.dummy = depthTexture(1, gl.NEAREST);
    this.fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.tex, 0);
    gl.drawBuffers([gl.NONE]);
    this.dirty = true;
  },
  destroy() {
    gl.deleteTexture(this.tex);
    gl.deleteTexture(this.dummy);
    gl.deleteFramebuffer(this.fbo);
  },
});

export function bakeShadow() {
  shadow.dirty = false;
  if (settings.shishi) buildShi();
  shadow.matrix = shadowMatrix(light.L);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.fbo);
  gl.viewport(0, 0, SIZE, SIZE);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  drawShadowCasters();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

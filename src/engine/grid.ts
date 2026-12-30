/** Draws the grid of the plot over the finished picture while the player builds. */
import { viewport } from '@/domain/camera';
import { COLS, ROWS } from '@/domain/garden/cells';
import { edit, marks } from '@/domain/garden/editor';
import { itemSize } from '@/domain/garden/layout';
import { bindTex, gl, quad, register, tex } from '@/engine/gpu';
import { gridProgram } from '@/engine/shaders/grid';
import { bindProgram } from '@/engine/uniforms';
import { targets } from '@/engine/viewport';

const cells = register({
  tex: null! as WebGLTexture,
  /** The marks in the texture; -1 when it is new. */
  version: -1,
  create() {
    this.tex = tex(COLS, ROWS, gl.R8, gl.RED, gl.UNSIGNED_BYTE, null);
    this.version = -1;
  },
  destroy() {
    gl.deleteTexture(this.tex);
  },
});

/** Into the buffer in use, which must be as large as the garden layer. */
export function drawGrid() {
  if (!edit.on) return;
  bindProgram(gridProgram);
  bindTex(gridProgram, 'uMarks', cells.tex, 0);
  if (cells.version !== edit.version) {
    cells.version = edit.version;
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COLS, ROWS, gl.RED, gl.UNSIGNED_BYTE, marks());
  }
  const { garden } = targets,
    { selected } = edit;
  bindTex(gridProgram, 'uGarden', garden.versions[garden.newest].depth, 1);
  gl.uniform1f(gridProgram.u.uPx, garden.w / viewport.w);
  if (selected) {
    const [w, d] = itemSize(selected);
    gl.uniform4f(gridProgram.u.uFrame, selected.x, selected.z, selected.x + w, selected.z + d);
  } else gl.uniform4f(gridProgram.u.uFrame, -9, -9, -9, -9);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(quad.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.BLEND);
  // The layer is written to again, and must not be bound then.
  gl.bindTexture(gl.TEXTURE_2D, null);
}

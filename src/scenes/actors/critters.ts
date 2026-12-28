/** Frog, insects and bird share one mesh; wings come last because they are see-through. */
import { bird, birdOn } from '@/domain/animals/bird';
import { frog } from '@/domain/animals/frog';
import { butts, flies } from '@/domain/animals/insects';
import { gl } from '@/engine/gpu';
import { changed, setIdx, upload } from '@/engine/mesh';
import { buildFrog } from '@/scenes/actors/frog';
import { pairShape } from '@/scenes/actors/bird';
import { buildBugs } from '@/scenes/actors/insects';
import { critters, pen } from '@/scenes/actors/sculpt';

export function buildCrit() {
  critters.n = 0;
  const up = (l: { p: number[] }[]) => l.filter((o) => o.p[1] < 3.1).length;
  pen.need = changed(
    'crit',
    (frog.st === 'gone') +
      '|' +
      up(flies) +
      '|' +
      up(butts) +
      '|' +
      (birdOn() ? (bird.carry ? 2 : 1) + bird.st : 0) +
      '|' +
      pairShape(),
  );
  if (pen.need) pen.idx = [];
  buildFrog();
  buildBugs();
  upload(critters);
  if (pen.need) setIdx(critters, pen.idx);
}

export function drawCrit() {
  if (!critters.cnt) return;
  gl.bindVertexArray(critters.vao);
  gl.drawElements(gl.TRIANGLES, pen.solid, gl.UNSIGNED_INT, 0);
  const n = critters.cnt - pen.solid;
  if (n > 0) {
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, pen.solid * 4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
}

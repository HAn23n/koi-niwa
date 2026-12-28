/** Puts a finished garden layer, colour and depth, under the moving things. */
import { prog } from '@/engine/gpu';
import { QUAD } from '@/engine/shaders/chunks';

export const copyProgram = prog(
  QUAD,
  `
in vec2 v;
out vec4 o;
uniform sampler2D uOld, uNew;
uniform highp sampler2D uOldDepth, uNewDepth;
uniform float uMix;
void main() {
  o = mix(texture(uOld, v), texture(uNew, v), uMix);
  gl_FragDepth = uMix<.5?texture(uOldDepth, v).r:texture(uNewDepth, v).r;
}
`,
);

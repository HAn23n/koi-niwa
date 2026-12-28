/** Wave equation on a grid: height in x, previous height in y. */
import { prog } from '@/engine/gpu';
import { QUAD } from '@/engine/shaders/chunks';
import { POOL_H, POOL_W } from '@/shared/projection';

export const SIM_W = 640;

export const SIM_H = 412;

export const simProgram = prog(
  QUAD,
  `
in vec2 v;
out vec4 o;
uniform sampler2D uH;
uniform vec4 uD[24];
uniform int uN;
uniform float uWet;
const vec2 px = 1./vec2(${SIM_W}., ${SIM_H}.);
void main() {
  vec2 c = texture(uH, v).xy;
  float l = texture(uH, v-vec2(px.x, 0)).x, r = texture(uH, v+vec2(px.x, 0)).x, a = texture(uH, v-vec2(0, px.y)).x, b = texture(uH, v+vec2(0, px.y)).x;
  float n = c.x*2.-c.y+.30*(l+r+a+b-4.*c.x);
  n = mix(n, c.x, .006);
  n *= mix(.9885, .972, uWet);
  vec2 w = v*vec2(${POOL_W.toFixed(2)}, ${POOL_H.toFixed(2)});
  for (int i = 0; i<uN; i++) {
    float d = length(w-uD[i].xy)/uD[i].z;
    n += uD[i].w*(1.-d*d)*exp(-d*d*1.2);
  }
  vec2 e = min(v, 1.-v);
  n *= smoothstep(0., .03, min(e.x, e.y))*.12+.88;
  o = vec4(n, c.x, 0, 1);
}
`,
);

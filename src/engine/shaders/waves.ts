/** Wave equation on a grid: height in x, previous height in y. */
import { prog } from '@/engine/gpu';
import { QUAD } from '@/engine/shaders/chunks';

export const simProgram = prog(
  QUAD,
  `
in vec2 v;
out vec4 o;
uniform sampler2D uH;
uniform vec4 uD[24];
uniform int uN;
uniform float uWet, uSpring, uFree;
uniform vec2 uSim;
uniform vec4 uGR;
uniform sampler2D uSdf;
void main() {
  vec2 px = uSim;
  vec2 c = texture(uH, v).xy;
  float l = texture(uH, v-vec2(px.x, 0)).x, r = texture(uH, v+vec2(px.x, 0)).x, a = texture(uH, v-vec2(0, px.y)).x, b = texture(uH, v+vec2(0, px.y)).x;
  float n = c.x*2.-c.y+uSpring*(l+r+a+b-4.*c.x);
  n = mix(n, c.x, .006);
  n *= mix(.9885, .972, uWet);
  vec2 w = v*uGR.zw;
  for (int i = 0; i<uN; i++) {
    float d = length(w-uD[i].xy)/uD[i].z;
    n += uD[i].w*(1.-d*d)*exp(-d*d*1.2);
  }
  vec2 e = min(v, 1.-v);
  n *= smoothstep(0., .03, min(e.x, e.y))*.12+.88;
  /* Waves end at the bank instead of passing under the land into the next pond */
  if (uFree>.5)n *= smoothstep(-.03, .02, (texture(uSdf, v).r-.5)*2.);
  o = vec4(n, c.x, 0, 1);
}
`,
);

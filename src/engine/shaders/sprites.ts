/** Lamp glow, fireflies, snowflakes and bubbles as point sprites. */
import { prog } from '@/engine/gpu';
import { CAM } from '@/engine/shaders/chunks';

export const glowProgram = prog(
  `
layout(location = 0) in vec4 aP;
layout(location = 1) in vec4 aC;
out vec4 vC;
uniform int uMode;
uniform float uPx;
` +
    CAM +
    `
void main() {
  vC = aC;
  vec3 p = aP.xyz;
  if (uMode == 2)p.y = -p.y;
  gl_Position = proj(p);
  gl_PointSize = clamp(uPx*aP.w/gl_Position.w, 1., 480.);
}
`,
  `
in vec4 vC;
out vec4 o;
void main() {
  float d = length(gl_PointCoord-.5)*2.;
  if (d>1.)discard;
  float f = 1.-d;
  if (vC.a<0.) {
    o = vec4(vC.rgb*smoothstep(1., .35, d), 0.);
    return;
  }
  o = vec4(vC.rgb*(vC.a>.5?f*f*f*.55:exp(-d*d*60.)*1.6+f*f*f*.42), 0.);
}
`,
);

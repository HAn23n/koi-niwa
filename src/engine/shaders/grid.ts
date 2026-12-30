/** Over the finished picture: the grid on the ground, the marked cells, and a frame around the selected item. */
import { CELL } from '@/domain/garden/cells';
import { prog } from '@/engine/gpu';
import { CAM, QUAD } from '@/engine/shaders/chunks';

export const gridProgram = prog(
  QUAD,
  `
in vec2 v;
out vec4 o;
uniform sampler2D uMarks;
uniform highp sampler2D uGarden;
uniform vec4 uFrame; /* First and last corner of the selected item, in cells */
uniform float uPx;   /* Pixels of this buffer to one of the page, so that lines are as wide in the small buffers */
uniform float uNight;
` +
    CAM +
    `
/* How much of a pixel is covered by a line w pixels of the page wide, whose middle is d pixels of the buffer away */
float line(float d, float w) {
  w *= uPx*.5;
  return max(0., min(d+.5, w)-max(d-.5, -w));
}
float lines(vec2 q, vec2 px, float w) {
  vec2 d = abs(fract(q-.5)-.5)/px;
  return max(line(d.x, w), line(d.y, w));
}
void over(vec3 c, float a) {
  o = o*(1.-a)+vec4(c, 1)*a;
}
void main() {
  o = vec4(0);
  /* The same plane as camHit, so that a marked cell lies under the pointer */
  vec3 rd = rayOf(uRect.xy+vec2(v.x, 1.-v.y)*uRect.zw);
  vec2 q = (uCP.xz-rd.xz*(uCP.y/rd.y)-GR.xy)/${CELL};
  vec2 dx = dFdx(q), dy = dFdy(q), px = vec2(length(vec2(dx.x, dy.x)), length(vec2(dx.y, dy.y)));
  ivec2 cell = ivec2(floor(q));
  if (any(lessThan(cell, ivec2(0)))||any(greaterThanEqual(cell, textureSize(uMarks, 0))))return;
  /* What stands higher than this in the garden hides the grid */
  float far = (texture(uGarden, v).r*2.-1.)/uDepth.y+uDepth.x;
  if (uCP.y+rd.y*far>.2)return;

  float mark = texelFetch(uMarks, cell, 0).r*255.;
  float fine = 1.-smoothstep(.04, .13, max(px.x, px.y)*uPx);
  vec3 pale = vec3(.93, .97, .90);
  if (mark>1.5) {
    /* Stripes, for those who cannot tell the colours apart */
    float d = abs(fract(q.x+q.y)-.5)/length(vec2(dx.x+dx.y, dy.x+dy.y));
    over(vec3(.86, .12, .09), .52);
    over(vec3(1., .80, .74), clamp(.17/length(vec2(dx.x+dx.y, dy.x+dy.y))-d+.5, 0., 1.)*.55);
  } else if (mark>.5)over(vec3(.25, .95, .50), .45);
  over(pale, lines(q, px, 1.)*fine*(mark>.5?.5:mix(.20, .13, uNight)));
  over(pale, lines(q/4., px/4., 1.5)*mix(.34, .22, uNight));
  vec2 inside = min(q-uFrame.xy, uFrame.zw-q)/px;
  over(vec3(1., .88, .45), line(abs(min(inside.x, inside.y)), 3.)*.95);
}
`,
);

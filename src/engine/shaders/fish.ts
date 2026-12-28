/** Koi bodies and fins. */
import { prog } from '@/engine/gpu';
import { CAM, FISHV, LGT, NOISE, UWG } from '@/engine/shaders/chunks';

export const fishProgram = prog(
  FISHV +
    CAM +
    `
void main() {
  vP = aP;
  vN = aN;
  vU = aU;
  vI = aI;
  vec3 p = aP;
  if (uShadow == 1) {
    p.xz += vec2(.10, .05)*(1.+(p.y+.6));
    p.y = -.5;
  }
  gl_Position = proj(p);
}
`,
  `
in vec3 vP, vN;
in vec4 vU;
flat in vec4 vI;
out vec4 o;
uniform int uShadow;
uniform float uT, uWet;
` +
    NOISE +
    LGT +
    UWG +
    `
/* vU: u along the body (0 head, 1 tail base), v around it (0 back, +-1 belly), part, fin rays; vI: pattern, seed */
vec3 lin(vec3 c) {
  return c*c;
}
void main() {
  if (uShadow == 1) {
    o = vec4(1);
    return;
  }
  float u = vU.x, w = vU.y, part = vU.z, kind = vI.x, sd = vI.y;
  vec3 N = normalize(vN);
  vec3 V = normalize(uCP-vP);
  if (part>.5&&dot(N, V)<0.)N = -N;
  vec3 white = lin(vec3(.97, .94, .88)), red = lin(vec3(.93, .25, .07)), org = lin(vec3(.98, .50, .09)), gold = lin(vec3(.96, .74, .27)), ink = lin(vec3(.10, .10, .12));
  vec2 q = vec2(u*3.6+sd*7., w*1.15+sd*3.);
  float warp = fbm(q*2.3+4.);
  float pat = fbm(q*vec2(.95, .75)+warp*.5);
  vec3 base = white;
  float ed = .012+fwidth(pat);
  float back = 1.-smoothstep(.45, .95, abs(w)+(warp-.5)*.35);
  if (kind<.5) {
    base = mix(white, red, smoothstep(.47-ed, .47+ed, pat+.06*back)*back);
  } else if(kind<1.5) {
    base = mix(org, lin(vec3(1., .66, .25)), smoothstep(.3, 1., abs(w)));
    base *= .86+.3*warp;
  } else if(kind<2.5) {
    base = mix(white, red, smoothstep(.45-ed, .45+ed, pat+.04*back)*back);
    float s = fbm(q*1.9+21.);
    base = mix(base, ink, smoothstep(.62-ed, .62+ed, s)*back);
  } else if(kind<3.5) {
    base = mix(gold, lin(vec3(1., .9, .62)), smoothstep(.2, .9, abs(w)));
    base *= .85+.3*warp;
  } else if(kind<4.5) {
    base = mix(red, white, smoothstep(.56-ed, .56+ed, pat)*.95);
    base = mix(base, white, smoothstep(.55, .95, abs(w)));
  } else {
    base = white*vec3(1., .97, .9);
    base = mix(base, red, (1.-smoothstep(.05, .075, length(vec2(u-.12, w*.11))))) ;
  }
  float a = 1., spec = .45, gloss = 46.;
  if (part<.5) {
    float body = smoothstep(.2, .25, u)*(1.-smoothstep(.95, 1., u));
    vec2 n2 = vec2(u*34.+w*8., u*34.-w*8.);
    vec2 f = abs(fract(n2)-.5);
    float net = smoothstep(.34, .49, max(f.x, f.y));
    float fade = 1.-smoothstep(.2, .55, max(fwidth(n2.x), fwidth(n2.y)));
    base *= 1.-.20*net*body*fade;
    base *= 1.+.07*(1.-net)*body*fade;
    float gill = smoothstep(.012, .0, abs(u-.215+.035*w*w))*smoothstep(.25, .5, abs(w));
    base *= 1.-.35*gill;
    base = mix(base, base*vec3(1., .93, .86), 1.-smoothstep(.0, .2, u));
    float nos = length(vec2((u-.035)*1., (abs(w)-.30)*.07));
    base *= 1.-.6*(1.-smoothstep(.004, .008, nos));
    vec2 e = vec2(u-.082, (abs(w)-.60)*.105);
    float ey = length(e);
    base = mix(base, lin(vec3(.75, .62, .35)), 1.-smoothstep(.0125, .0155, ey));
    float pu = 1.-smoothstep(.0085, .0105, ey);
    base = mix(base, vec3(.004), pu);
    base *= 1.-.25*smoothstep(.35, .0, abs(w))*0.;
    base *= mix(1., .62, smoothstep(.55, 1., abs(w)));
  } else {
    float ray = vU.w, len = vU.x;
    vec3 fc = kind<.5||kind>1.5&&kind<2.5||kind>4.5?white:base;
    if (kind>.5&&kind<1.5)fc = org;
    if (kind>2.5&&kind<3.5)fc = gold;
    if (kind>3.5&&kind<4.5)fc = mix(red, white, .55);
    float r = .5+.5*cos(ray*TAU*1.);
    float ln = smoothstep(.55, 1., r);
    base = fc*(.72+.4*ln);
    a = mix(.88, .42, smoothstep(.1, 1., len))*(.72+.28*ln);
    spec = .15;
    if (kind>1.5&&kind<2.5)base = mix(base, ink, .6*ln*smoothstep(.2, .7, len));
  }
  vec3 L = uL;
  float nl = dot(N, L), dif = mix(clamp(nl*.72+.28, 0., 1.), clamp(N.y*.4+.6, 0., 1.), uWet*.8);
  float dap = smoothstep(.34, .62, fbm(vP.xz*1.5+vec2(uT*.02, 3.)));
  dap = mix(mix(.62, 1.25, dap), .95, uWet);
  float cs = 0.;
  {
    vec2 c = vP.xz*7.;
    c += vec2(vn(c*.7+uT*.5), vn(c*.7-uT*.45+9.))*2.2;
    float n = abs(vn(c+uT*.3)-.5);
    cs = pow(1.-smoothstep(0., .17, n), 2.);
  }
  float under = smoothstep(.62, .95, vP.x)*smoothstep(-2.95, -2.75, vP.z)*(1.-smoothstep(-2.38, -2.12, vP.z));
  dap *= 1.-.72*under;
  vec3 amb = mix(vec3(.20, .24, .19), vec3(.32, .36, .37), uWet)*uAmbC;
  vec3 c = base*(amb+dif*dap*mix(vec3(1.05, .98, .82)*uSunC, vec3(.62, .66, .68)*uAmbC, uWet)+cs*.42*max(N.y, 0.)*(1.-uWet)*(1.-under)*uSunC+lamps(vP, N)*.9);
  float sp = pow(max(dot(N, normalize(L+V)), 0.), gloss)*spec;
  c += sp*dap*mix(vec3(1., .96, .85)*uSunC, vec3(.5)*uAmbC, uWet);
  float fr = pow(1.-max(dot(N, V), 0.), 3.);
  c = mix(c, c*vec3(.45, .55, .42), fr*.7);
  if (uUnder>.5) {
    c = c*1.15+base*cs*.55*max(N.y, 0.)*uSunC;
    c = fogU(c, vP);
    c = sqrt(clamp(c, 0., 1.));
    a = part<.5?1.:min(1., a*1.2);
    o = vec4(c*a, a);
    return;
  }
  float d = max(-vP.y, 0.);
  c *= exp(-d*vec3(1.5, 1.05, 1.7));
  a *= exp(-d*1.55);
  c = sqrt(clamp(c, 0., 1.));
  o = vec4(c*a, a);
}
`.replace(/TAU/g, '6.2831853'),
);

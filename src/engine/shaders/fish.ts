/** Koi: bends the model along each fish's spine, moves the fins, and paints scales, patterns and fin rays. */
import { SPINE } from '@/domain/fish';
import { prog } from '@/engine/gpu';
import { CAM, LGT, NOISE, SCALES, UWG } from '@/engine/shaders/chunks';

export const MAX_FISH = 36;
/** Per fish: the spine, then (y, pitch, length, stroke), (wave size, speed, bend, fin beat), (pattern, seed, bite, -). */
export const FISH_FLOATS = SPINE * 2 + 12;
const VECS = FISH_FLOATS / 4,
  SPINE_VECS = SPINE / 2;

export const fishProgram = prog(
  `
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
layout(std140) uniform Koi {
  vec4 uKoi[${MAX_FISH * VECS}];
};
uniform int uShadow;
out vec3 vP, vN, vT;
out vec4 vU;
out vec3 vF;
flat out vec4 vI;
` +
    CAM +
    `
vec2 spineAt(int o, float u) {
  float q = clamp(u, 0., 1.)*${SPINE - 1}.;
  int i = min(${SPINE - 2}, int(q));
  vec4 v = uKoi[o+i/2];
  vec2 a = v.xy, b = v.zw;
  if ((i&1) == 1) {
    a = v.zw;
    b = uKoi[o+i/2+1].xy;
  }
  return mix(a, b, q-float(i));
}
mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}
/* The wave that runs down a swimming body, wider towards the tail */
float sway(float u, float phase) {
  return sin(phase-u*4.6)*(.1+.05*cos(u*3.)+1.05*u*u);
}
void main() {
  int o = gl_InstanceID*${VECS};
  vec4 A = uKoi[o+${SPINE_VECS}], B = uKoi[o+${SPINE_VECS + 1}], C = uKoi[o+${SPINE_VECS + 2}];
  float L = A.z, ph = A.w, sp = B.y, bend = B.z, beat = B.w;
  float part = aU.z, side = aI.y, t = aI.z, k = aI.w, fast = clamp(sp*2.2, 0., 1.);
  vec3 p = aP, n = aN;
  if (part>.5&&part<2.5) {
    /* Paired fins swing at the root, fold when the fish speeds up, and brake on the inside of a turn */
    float far = part<1.5?1.:.6, late = side>0.?0.:.5;
    vec3 root = part<1.5?vec3(.24, -.052, side*.074):vec3(.51, -.075, side*.036);
    float wave = sin(beat+late-t*1.3+part*2.);
    float fold = clamp(sp-.18, 0., .4)*1.5*far-wave*.15*far+clamp(side*bend*.25, -.3, .2);
    vec3 d = p-root;
    d.z *= side;
    d.xz = rot(-fold)*d.xz;
    d.z *= side;
    n.z *= side;
    n.xz = rot(-fold)*n.xz;
    n.z *= side;
    d.y += (wave*.030-cos(beat+late-t*2.4)*.012*t)*t*far;
    p = root+d;
  } else if(part>2.5&&part<4.5) {
    /* Dorsal and anal fins ripple, and lie down at speed */
    float low = part<3.5?1.:-1.;
    p.y -= low*t*.034*fast;
    p.x += t*.02*fast;
    p.z += (sin(ph*.5-k*3.-t*.8)*.017+sin(ph-p.x*4.6-t*1.5)*.012*fast+bend*.006)*t;
    n = normalize(n+vec3(0., .5*low, 0.));
  } else if(part>4.5&&part<5.5) {
    /* The tail trails behind the stroke that moves it, and hangs a little to one side */
    float d = p.x-.985, yaw = sin(ph-5.1-t*1.15)*(.26+.42*clamp(sp*2., 0., .9))*t;
    float lean = .42+.22*sin(ph*.5);
    p.z += p.y*lean*t+d*sin(yaw)+p.y*p.y*1.2*sin(ph-6.2)*t;
    p.x = .985+d*cos(yaw);
    n = normalize(vec3(sin(yaw), .55, cos(yaw)));
  } else if(part>6.5)p.z += side*sin(beat*1.7+t*2.)*.003*t;
  float roll = clamp(bend*.13, -.22, .22);
  p.yz = rot(roll)*p.yz;
  n.yz = rot(roll)*n.yz;

  float u = clamp(p.x, 0., 1.), e = .03;
  vec2 at = spineAt(o, u), f = normalize(spineAt(o, u-.045)-spineAt(o, u+.045)+vec2(1e-6, 0.));
  vec2 across = vec2(-f.y, f.x);
  at += across*sway(u, ph)*L*B.x;
  f = normalize(f-across*(sway(u+e, ph)-sway(u-e, ph))*B.x/(2.*e));
  across = vec2(-f.y, f.x);
  vec2 xz = at+(across*p.z-f*(p.x-u))*L;
  vP = vec3(xz.x, A.x+(p.y-.103)*L-A.y*L*u*.8, xz.y);
  vN = vec3(across.x*n.z-f.x*n.x, n.y, across.y*n.z-f.y*n.x);
  vF = vec3(-f.x, 0., -f.y);
  vU = aU;
  vT = vec3(t, k, part>4.5&&part<5.5?abs(k*2.-1.):aP.y);
  vI = C;
  vec3 q = vP;
  if (uShadow == 1) {
    q.xz += vec2(.10, .05)*(1.+(q.y+.6));
    q.y = -.5;
  }
  gl_Position = proj(q);
}
`,
  `
in vec3 vP, vN, vT;
in vec4 vU;
in vec3 vF;
flat in vec4 vI;
out vec4 o;
uniform int uShadow;
uniform float uT, uWet;
` +
    NOISE +
    SCALES +
    LGT +
    UWG +
    `
/* Part numbers as in scenes/actors/fish.ts. On the body vU.xy is (snout to tail, back 0 to belly 1 with a sign). */
const vec3 WHITE = vec3(.93, .90, .84), RED = vec3(.74, .085, .016), ORANGE = vec3(.86, .27, .022), GOLD = vec3(.80, .47, .075), INK = vec3(.014, .014, .019);

float back(float v) {
  return 1.-smoothstep(.36, .70, abs(v));
}
/* Red plates: a few large ones along the back that reach down the sides, none on the lips and the root of the tail. */
float plates(vec2 s, float sd) {
  float n = vn(vec2(s.x*4.4+sd*31., s.y*1.5+sd*17.))*.7+vn(vec2(s.x*10.+sd*13., s.y*4.+sd*7.))*.3;
  return n-smoothstep(.30, .72, abs(s.y)+(vn(vec2(s.x*7.+sd*5., s.y*3.))-.5)*.3)*.55-smoothstep(.075, .03, s.x)*.4-smoothstep(.16, .36, abs(s.y))*smoothstep(.24, .17, s.x)*.4-smoothstep(.90, .97, s.x)*.4;
}
vec3 coat(vec2 s, float kind, float sd, float soft) {
  float ed = .010+soft;
  if (kind<.5)return mix(WHITE, RED, smoothstep(.425-ed, .425+ed, plates(s, sd)));
  if (kind<1.5)return mix(ORANGE, vec3(.90, .46, .12), smoothstep(.45, .85, abs(s.y)))*(.88+.24*vn(vec2(s.x*7., s.y*3.+sd*9.)));
  if (kind<2.5) {
    vec3 c = mix(WHITE, RED, smoothstep(.44-ed, .44+ed, plates(s, sd)));
    float k = vn(vec2(s.x*9.5+sd*23., s.y*4.2+sd*3.))*.75+vn(vec2(s.x*24.+sd, s.y*10.))*.25;
    return mix(c, INK, smoothstep(.635-ed, .635+ed, k)*(1.-smoothstep(.38, .62, abs(s.y)))*smoothstep(.20, .26, s.x));
  }
  if (kind<3.5)return mix(GOLD, vec3(.90, .72, .36), smoothstep(.4, .9, abs(s.y)))*(.92+.16*vn(vec2(s.x*6., s.y*2.+sd*9.)));
  if (kind<4.5) {
    float n = plates(s, sd+.37)+smoothstep(.12, .05, s.x)*.25;
    return mix(WHITE, RED, smoothstep(.20-ed, .20+ed, n));
  }
  float w = length(vec2(s.x-.118, s.y*.135))+(vn(vec2(s.x*46.+sd*9., s.y*9.))-.5)*.010;
  return mix(WHITE, RED, smoothstep(.034+ed*.1, .034-ed*.1, w));
}
void main() {
  if (uShadow == 1) {
    o = vec4(1);
    return;
  }
  float part = vU.z, kind = floor(vI.x+.5), sd = vI.y, metal = kind == 3.?1.:0.;
  vec3 N = normalize(vN), V = normalize(uCP-vP), T = normalize(vF);
  vec3 base;
  float a = 1., spec = .30, gloss = 38., thin = 0., shade = 1.;
  if (part<.5) {
    float u = vU.x, v = vU.y, av = abs(v), ca = cos(v*3.14159);
    vec2 q = vec2(u*46., v*12.), w = fwidth(q);
    float near_ = 1.-smoothstep(.22, .60, max(w.x, w.y));
    float cover = .222-.03*(ca+.15)*(ca+.15), behind = u-cover;
    float scaly = smoothstep(.0, .010, behind)*(1.-smoothstep(.955, .985, u));
    vec4 s = scaleAt(q);
    vec2 mid = s.zw/vec2(46., 12.);
    float soft = fwidth(u)*3.;
    /* Colour changes at the edge of a scale, not across it */
    base = mix(coat(vec2(u, v), kind, sd, soft+.02), coat(mid, kind, sd, soft), scaly*near_);
    float e = length(s.xy*vec2(.62, 1.55)), rim = smoothstep(.70, .98, e);
    float grow = scaly*near_*mix(1., .35, smoothstep(.45, .8, av));
    base *= 1.+grow*(.07-.27*rim+.08*(h1(s.zw+3.)-.5));
    base += grow*metal*vec3(.16, .11, .04)*(1.-rim);
    vec3 across = normalize(cross(N, T));
    N = normalize(N+grow*(T*(s.x*.11-.07)+across*s.y*.24));
    /* Head: smooth, a little rosy, with gill covers, nostrils and mouth */
    float head = 1.-smoothstep(-.004, .004, behind);
    base = mix(base, base*vec3(1., .95, .90), head);
    base *= 1.-.10*head*vn(vec2(u*60., v*14.)+sd*7.);
    float side = smoothstep(.22, .42, av)*(1.-smoothstep(.80, .95, av));
    shade *= 1.-.62*side*smoothstep(.016, .001, behind)*step(0., behind);
    shade *= 1.-.22*side*smoothstep(.006, .0, abs(behind+.062+.02*ca));
    float nose = length(vec2(u-.041, (av-.155)*.13));
    shade *= 1.-.75*smoothstep(.0052, .0030, nose);
    base = mix(base, base*1.12+.03, .5*smoothstep(.0085, .006, nose)*smoothstep(.004, .0055, nose));
    float lip = abs(vT.z+.0185+u*.32);
    shade *= 1.-.7*smoothstep(.0030, .0008, lip)*(1.-smoothstep(.028, .036, u))*smoothstep(.12, .25, av);
    base = mix(base, base*vec3(1., .84, .78), .5*(1.-smoothstep(.012, .03, u)));
    /* Lateral line */
    shade *= 1.-.20*grow*smoothstep(.030, .008, abs(av-.49))*step(.4, fract(q.x));
    /* The socket around the eye */
    float eye = length(vec2(u-.083, (av-.47)*.13));
    shade *= 1.-.45*smoothstep(.0205, .0125, eye);
    shade *= mix(.58, 1., smoothstep(-.75, .25, N.y));
    spec = mix(.34, .85, metal);
    gloss = mix(44., 26., metal);
  } else if(part<5.5) {
    /* Fins: bony rays that branch towards the edge, with clear skin between */
    float t = vU.x, x = vU.y*vU.w;
    float w = fwidth(x), one = pow(.5+.5*cos(x*6.28318), 2.5), two = pow(.5+.5*cos(x*12.56637), 2.);
    float ray = mix(one, max(one*.8, two*.8), smoothstep(.45, .75, t));
    ray = mix(ray, .42, smoothstep(.35, .9, w));
    vec3 skin = kind == 1.?ORANGE:kind == 3.?GOLD:kind == 4.?mix(RED, WHITE, .45):WHITE;
    vec3 tip = mix(skin, vec3(.86, .87, .84), .55);
    base = mix(skin, tip, smoothstep(.05, .7, t))*(.70+.42*ray)*(1.-.05*sin(t*120.)*(1.-smoothstep(.2, .5, fwidth(t*19.))));
    if (kind == 2.)base = mix(base, INK, smoothstep(.55, .7, vn(vec2(floor(x+.5)*1.7+sd*9., part*3.)))*one*smoothstep(.95, .5, t)*.8);
    if (part>2.5&&part<3.5&&(kind<.5||kind == 2.))base = mix(base, RED, .55*smoothstep(.45, .25, t)*step(.5, vn(vec2(vU.y*4.+sd*9., 3.))));
    a = mix(.97, .34, smoothstep(.02, .62, t))+.34*ray*smoothstep(.02, .3, t);
    a *= 1.-smoothstep(.0, 1., (t-(.95-.045*(1.-ray)))/.05);
    N = normalize(N+cross(N, T)*(.5-ray)*.35);
    if (dot(N, V)<0.)N = -N;
    thin = .55;
    spec = .16;
    gloss = 30.;
  } else if(part<6.5) {
    /* Eye: black pupil, thin gold ring, dark rim */
    float r = sin(vU.x*1.948), w = fwidth(r)+.02;
    base = mix(vec3(.62, .38, .09), vec3(.10, .07, .04), smoothstep(.76, .92, r));
    base = mix(vec3(.003), base, smoothstep(.60-w, .60+w, r));
    base = mix(base, coat(vec2(.083, .4), kind, sd, .02)*.45, smoothstep(.93, 1., r)*.8);
    spec = 1.4;
    gloss = 90.;
  } else {
    base = mix(coat(vec2(.03, .5), kind, sd, .02), WHITE, .4)*vec3(1., .88, .8);
  }
  vec3 L = uL;
  float nl = dot(N, L);
  if (thin>0.)nl = mix(nl, abs(nl), thin);
  float dif = mix(clamp(nl*.76+.24, 0., 1.), clamp(N.y*.4+.6, 0., 1.), uWet*.8);
  float dap = smoothstep(.34, .62, fbm(vP.xz*1.5+vec2(uT*.02, 3.)));
  dap = mix(mix(.62, 1.25, dap), .95, uWet);
  float cs = 0.;
  {
    vec2 c = vP.xz*7.;
    c += vec2(vn(c*.7+uT*.5), vn(c*.7-uT*.45+9.))*2.2;
    float n = abs(vn(c+uT*.3)-.5);
    cs = pow(1.-smoothstep(0., .17, n), 2.);
  }
  float under = smoothstep(.62, .95, vP.x)*smoothstep(-2.95, -2.75, vP.z)*(1.-smoothstep(-2.38, -2.12, vP.z))*(1.-uFree);
  dap *= 1.-.72*under;
  vec3 amb = mix(vec3(.20, .24, .19), vec3(.32, .36, .37), uWet)*uAmbC;
  vec3 c = base*shade*(amb+dif*dap*mix(vec3(1.05, .98, .82)*uSunC, vec3(.62, .66, .68)*uAmbC, uWet)+cs*.42*max(N.y, 0.)*(1.-uWet)*(1.-under)*uSunC+lamps(vP, N)*.9);
  /* Wet skin: a tight glint on a soft sheen; metallic koi reflect in their own colour */
  float h = max(dot(N, normalize(L+V)), 0.);
  vec3 glint = (pow(h, gloss)*spec+pow(h, 9.)*spec*.16)*mix(vec3(1), base*1.6, metal);
  c += glint*dap*shade*mix(vec3(1., .96, .85)*uSunC, vec3(.5)*uAmbC, uWet);
  float edge = pow(1.-max(dot(N, V), 0.), 3.);
  c = mix(c, c*vec3(.45, .55, .42), edge*.6*(1.-thin));
  if (uUnder>.5) {
    c = c*1.15+base*shade*cs*.55*max(N.y, 0.)*uSunC;
    c = fogU(c, vP);
    c = sqrt(clamp(c, 0., 1.));
    a = thin>0.?min(1., a*1.15):1.;
    o = vec4(c*a, a);
    return;
  }
  float d = max(-vP.y, 0.);
  c *= exp(-d*vec3(1.5, 1.05, 1.7));
  a *= exp(-d*1.55);
  c = sqrt(clamp(c, 0., 1.));
  o = vec4(c*a, a);
}
`,
);

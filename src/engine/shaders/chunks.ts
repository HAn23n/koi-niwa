/** GLSL shared by several programs. */
import { CAM_H, COS_P, FOCAL, SIN_P } from '@/shared/projection';

const CAMU = `
#ifndef CAMU_
#define CAMU_
uniform vec3 uCP;
uniform vec4 uCV;
/* Cosine and sine of the camera's turn */
uniform vec2 uYaw;
/* 1 in the player's own garden, where nothing has a fixed place */
uniform float uFree;
vec2 toView(vec2 p) {
  return vec2(uYaw.x*p.x-uYaw.y*p.y, uYaw.y*p.x+uYaw.x*p.y);
}
vec2 fromView(vec2 p) {
  return vec2(uYaw.x*p.x+uYaw.y*p.y, -uYaw.y*p.x+uYaw.x*p.y);
}
#endif
`;

export const CAM =
  CAMU +
  `
#define F uCV.z
#define HC uCP.y
#define SP uCV.x
#define CP uCV.y
#define GR uGR
uniform vec4 uGR;
uniform vec4 uRect;
uniform vec2 uDepth;
/* Where the reference camera sees a point of the water. The player's own garden has the middle of it everywhere. */
vec2 mainUV(vec2 P) {
  if (uFree>.5)return vec2(.5, .62);
  vec3 d = vec3(P.x, -${CAM_H.toFixed(1)}, P.y);
  float yc = d.y*${COS_P.toFixed(6)}-d.z*${SIN_P.toFixed(6)}, zc = max(-d.y*${SIN_P.toFixed(6)}-d.z*${COS_P.toFixed(6)}, .2);
  return vec2(1024.+${FOCAL}.*d.x/zc, 576.-${FOCAL}.*yc/zc)/vec2(2048., 1152.);
}
vec4 proj(vec3 p) {
  vec3 d = p-uCP;
  d.xz = toView(d.xz);
  float yc = d.y*CP-d.z*SP, zc = -d.y*SP-d.z*CP;
  vec2 px = vec2(1024.+F*d.x/zc, 576.-F*yc/zc)/vec2(2048., 1152.);
  vec2 q = (px-uRect.xy)/uRect.zw;
  return vec4((q.x*2.-1.)*zc, (1.-q.y*2.)*zc, (zc-uDepth.x)*uDepth.y*zc, zc);
}
vec3 rayOf(vec2 uv) {
  vec2 a = (uv*vec2(2048., 1152.)-vec2(1024., 576.))/F;
  a.y = -a.y;
  vec2 h = fromView(vec2(a.x, -a.y*SP-CP));
  return vec3(h.x, a.y*CP-SP, h.y);
}
`;

/** Puts a model built around the origin where it stands in the plot, turned by quarter turns. */
export const PLACED = `
uniform vec3 uAt;   /* Where a placed item stands; 0 for everything else */
uniform vec2 uTurn; /* Cosine and sine of its turn; (1, 0) for everything else */
vec3 turned(vec3 q) {
  return vec3(uTurn.x*q.x+uTurn.y*q.z, q.y, uTurn.x*q.z-uTurn.y*q.x);
}
`;

/** Water height at a point of the pool, between the last two steps of the simulation. */
export const WAVE = `
uniform sampler2D uH;
uniform float uWaveMix;
float wave(vec2 p) {
  vec2 h = texture(uH, p).xy;
  return mix(h.y, h.x, uWaveMix);
}
`;

export const NOISE = `
float h1(vec2 p) {
  p = fract(p*vec2(123.34, 456.21));
  p += dot(p, p+45.32);
  return fract(p.x*p.y);
}
vec2 h2(vec2 p) {
  float n = h1(p);
  return vec2(n, h1(p+n+7.1));
}
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(h1(i), h1(i+vec2(1, 0)), f.x), mix(h1(i+vec2(0, 1)), h1(i+vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i<4; i++) {
    s += a*vn(p);
    p = mat2(1.6, 1.2, -1.2, 1.6)*p+3.1;
    a *= .5;
  }
  return s;
}
`;

export const SCALES = `
/* Overlapping scales. The one nearer the head lies on top. Answers the offset within a scale and its middle. */
vec4 scaleAt(vec2 q) {
  float col = floor(q.x);
  vec2 d = vec2(0), mid = vec2(0);
  for (int i = 0; i<2; i++) {
    float c = col-1.+float(i), off = .5*mod(c, 2.), r = floor(q.y-off+.5)+off;
    d = vec2(q.x-c, q.y-r);
    mid = vec2(c+.7, r);
    if (length(d*vec2(.62, 1.55))<1.)break;
  }
  return vec4(d, mid);
}
`;

export const MIST = `
uniform float uMist;
uniform vec3 uMistC;
float mistD(vec2 q, float h) {
  vec2 w = q*vec2(.75, 1.25)+vec2(uT*.055, uT*.018)+h*11.;
  float n = fbm(w+fbm(w*.7+uT*.02)*1.1);
  return smoothstep(.36, .80, n)*mix(1., .5, smoothstep(1.6, 3.4, abs(q.x+.2))*(1.-uFree));
}
vec3 mist(vec3 c, vec3 p) {
  if (uMist<.01)return c;
  vec3 ro = uCP;
  float a = 0.;
  for (int i = 0; i<3; i++) {
    float h = i == 0?.07:i == 1?.22:.42;
    if (p.y<h) {
      vec3 q = mix(ro, p, clamp((uCP.y-h)/(uCP.y-p.y), 0., 1.));
      a += (1.-a)*mistD(q.xz, h)*(i == 0?.40:i == 1?.34:.24);
    }
  }
  float d = length(p-ro);
  a = 1.-(1.-a)*exp(-max(d-3.2, 0.)*.15);
  return mix(c, vec3(.80, .835, .80)*uMistC, clamp(a, 0., .86)*uMist);
}
`;

export const LGT =
  CAMU +
  `
uniform vec3 uL, uSunC, uAmbC;
uniform vec4 uLamp[8];
uniform float uLampK;
vec3 lamps(vec3 p, vec3 n) {
  vec3 s = vec3(0);
  if (uLampK<.01)return s;
  for (int i = 0; i<8; i++) {
    if (uLamp[i].w <= 0.)continue;
    vec3 d = uLamp[i].xyz-p;
    float q = dot(d, d);
    s += uLamp[i].w*(max(dot(n, d)/sqrt(q+1e-4), 0.)*.7+.3)/(1.+q*11.);
  }
  return s*vec3(1., .52, .17)*uLampK;
}
`;

export const PET = `
uniform float uSak, uSakT, uMoss, uFall, uSnow;
uniform vec3 uPetA, uPetB;
float petals(vec2 p, float den, out vec3 col) {
  if (uFall>.5)p *= .60;
  vec2 i = floor(p), f = fract(p);
  float a = 0.;
  col = vec3(0);
  for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
    vec2 g = vec2(x, y), q = i+g;
    if (h1(q+5.3)>den)continue;
    vec2 h = h2(q+17.);
    vec2 d = g+.15+.7*h-f;
    float an = h1(q+2.7)*6.2832;
    d = mat2(cos(an), sin(an), -sin(an), cos(an))*d;
    float e = length(vec2(d.x*1.75, d.y*(2.5-d.x*1.6)));
    e += .34*smoothstep(.13, .0, abs(d.y))*smoothstep(.12, .30, d.x);
    if (uFall>.5) {
      float ag = atan(d.y, d.x+.08);
      e = length(d+vec2(.08, 0))*(2.35-1.25*pow(abs(cos(ag*2.5)), 1.6));
    }
    float w = max(fwidth(p.x)*1.2, .05);
    float m = 1.-smoothstep(.62-w, .62+w, e);
    if (m>a) {
      a = m;
      col = mix(uPetA, uPetB, h.y)*(.86+.24*smoothstep(-.3, .3, d.x));
    }
  }
  return a;
}
`;

export const UWG = `
uniform float uUnder;
vec3 wcol(vec3 d) {
  vec3 lt = uAmbC*.45+uSunC*.65+vec3(.012, .018, .022);
  return mix(vec3(.010, .050, .042), vec3(.075, .235, .185), smoothstep(-.45, .60, d.y))*lt;
}
vec3 fogU(vec3 c, vec3 p) {
  vec3 v = p-uCP;
  float d = length(v);
  return mix(wcol(v/d), c, exp(-d*vec3(.58, .36, .44)));
}
`;

export const QUAD = `
out vec2 v;
void main() {
  v = vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position = vec4(v*2.-1., 0, 1);
}
`;

export const FISHV = `
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
out vec3 vP, vN;
out vec4 vU;
flat out vec4 vI;
uniform int uShadow;
`;

export const LIT =
  LGT +
  `
const vec3 SNOW = vec3(.80, .87, .96);
float snowK(vec3 p, float up, float th) {
  return smoothstep(th, th+.24, up*.88+(vn(p.xz*7.+p.y*3.)-.5)*.42+(vn(p.xz*23.)-.5)*.16);
}
#define LD uL
uniform float uLow;
uniform float uSun;
uniform highp sampler2DShadow uSM;
uniform mat4 uSMm;
uniform float uT, uWet;
float gobo(vec3 p) {
  vec2 q = p.xz-LD.xz/LD.y*p.y;
  float n = fbm(q*1.25+vec2(4.+uT*.012, 1.7));
  float b = .17*smoothstep(-1.5, -2.2, q.x)*smoothstep(-4.6, -3.9, q.y)+.13*smoothstep(.5, .9, q.x)*smoothstep(-3.2, -2.9, q.y)*smoothstep(-1.9, -2.2, q.y)+.04*smoothstep(.4, 1.4, q.x)*smoothstep(-4.8, -5.2, q.y);
  float k = smoothstep(.41-.07*uFree, .54+.07*uFree, n+b*(1.-uFree));
  /* No trees stand around the player's own garden, so its shade is thinner */
  return mix(k, 1., .45*uFree)*uSun;
}
float shad(vec3 p, float bias) {
  vec3 s = (uSMm*vec4(p, 1)).xyz*.5+.5;
  if (uFree>.5&&any(greaterThan(abs(s-.5), vec3(.5))))return 1.;
  s.z -= bias;
  if (uLow>.5)return texture(uSM, s);
  float a = 0.;
  const float e = .7/2048.;
  a += texture(uSM, s+vec3(e, e*.4, 0));
  a += texture(uSM, s+vec3(-e*.4, e, 0));
  a += texture(uSM, s+vec3(-e, -e*.4, 0));
  a += texture(uSM, s+vec3(e*.4, -e, 0));
  return a*.25;
}
vec3 tone(vec3 c) {
  c = mix(c, vec3(dot(c, vec3(.3, .59, .11))), .04*uWet);
  c = 1.-exp(-c*1.25);
  return sqrt(clamp(c, 0., 1.));
}
`;

export const LVS =
  `
layout(location = 0) in vec2 aT;
layout(location = 1) in vec4 iP;
layout(location = 2) in vec4 iA;
layout(location = 3) in vec4 iN;
layout(location = 4) in vec4 iC;
uniform int uMode;
uniform float uWind, uGrow;
out vec3 vP, vN;
out vec2 vT;
out float vG, vAO;
flat out vec4 vC;
` +
  CAM +
  PLACED +
  NOISE +
  LIT +
  `
/* iP: position and size; iA: leaf axis and width; iN: facing and shade; iC: colour and kind */
void main() {
  float k = iC.w, t = aT.x, s = aT.y, sz = iP.w*uGrow;
  vec3 P = turned(iP.xyz)+uAt, A = normalize(turned(iA.xyz)), N = normalize(turned(iN.xyz));
  vec3 B = normalize(cross(N, A));
  N = cross(A, B);
  float gust = (.55+.45*sin(uT*.5+P.x*.8+P.z*.5)+.7*uWet)*uWind;
  float ph = P.x*7.+P.y*5.+P.z*9.;
  float a1 = sin(uT*1.7+ph)*.6+sin(uT*2.9+ph*1.7)*.4;
  float w, bend;
  if (k<.5) {
    w = pow(sin(3.14159*pow(t, .72)), .8);
    bend = .35;
  } else if(k<1.5||k>3.5) {
    float q = pow(t, .86);
    w = pow(max(sin(3.14159*q), 0.), .62)*(1.06-.22*t)*(.96+.04*sin(t*13.+ph));
    bend = .30+.45*fract(ph*.37);
  } else if(k<2.5) {
    w = pow(sin(3.14159*pow(t, 1.25)*.86), .8);
    bend = .22;
    t *= 1.-.20*smoothstep(.55, 1., t)*(1.-abs(s));
  } else {
    w = (1.-t*t)*smoothstep(-.1, .15, t);
    bend = k<2.8?.5:.75;
  }
  float tw = a1*gust*(k<.5?.16:k<1.5?.10:k<2.5?.08:k>3.5?0.:.10);
  vec3 N2 = normalize(N+B*tw), A2 = normalize(A+N*tw*.7);
  vec3 B2 = normalize(cross(N2, A2));
  float cup = (k>.5&&k<1.5||k>3.5)?.10+.30*fract(ph*.71):.16;
  float wav = (k>.5&&k<1.5||k>3.5)?(sin(t*9.+s*2.+ph)*.030+sin(t*17.-ph)*.010)*abs(s):0.;
  vec3 p = P+A2*t*sz+B2*s*w*iA.w*sz*.5+N2*sz*(-bend*t*t*.5+cup*w*iA.w*.5*s*s+wav);
  vec3 n = normalize(N2+A2*bend*t-B2*cup*2.*s*.8);
  if (k<3.5) {
    vec2 wd = vec2(sin(uT*.8+P.x*1.3+P.z), cos(uT*.63+P.z*1.7))*gust;
    p += vec3(wd.x, 0., wd.y)*(k>.5&&k<1.5?.012:.006);
    if (k>.5&&k<1.5)p.y += sin(uT*.9+P.x*2.)*.006*gust;
  }
  vP = p;
  vN = n;
  vT = vec2(t, s);
  vC = iC;
  vAO = iN.w;
  vG = 0.;
  if (uMode == 1) {
    gl_Position = uSMm*vec4(p, 1);
    return;
  }
  vG = gobo(P);
  if (k>.5&&k<1.5)vG = max(vG, .45+.5*smoothstep(.42, .5, fract(ph*.53)));
  if (k>1.5&&k<2.5||k>.2&&k<.5)vG = max(vG, .62);
  if (uMode == 2)p.y = -p.y;
  if (uMode == 3) {
    p.xz += vec2(.42, .38)*(p.y+.3);
    p.y = -.3;
  }
  gl_Position = proj(p);
}
`;

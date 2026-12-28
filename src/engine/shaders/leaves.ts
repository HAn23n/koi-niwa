/** Instanced leaves, petals and needles. */
import { prog } from '@/engine/gpu';
import { LIT, LVS, MIST, NOISE } from '@/engine/shaders/chunks';

export const leafProgram = prog(
  LVS,
  `
in vec3 vP, vN;
in vec2 vT;
in float vG, vAO;
flat in vec4 vC;
out vec4 o;
uniform int uMode;
uniform float uFall, uSnow;
` +
    NOISE +
    LIT +
    MIST +
    `
void main() {
  if (uMode == 1) {
    o = vec4(1);
    return;
  }
  if (uMode == 3) {
    if (vP.y<-.02)discard;
    o = vec4(1);
    return;
  }
  if (uMode == 2&&vP.y<.0)discard;
  float k = vC.w, t = vT.x, s = vT.y;
  vec3 V = normalize(uCP-vP), N = normalize(vN);
  vec3 alb = vC.rgb;
  float big = (k>.5&&k<1.5||k>3.5)?1.:0.;
  float back = dot(N, V)<0.?1.:0.;
  if (big>.5) {
    /* Veins and blotches */
    float mid = 1.-smoothstep(.012, .035, abs(s)*(.5+.5*sin(3.14*t)));
    float x = fract((t-abs(s)*.28)*7.)-.5;
    float sv = (1.-smoothstep(.03, .085, abs(x)))*smoothstep(.02, .1, abs(s))*(1.-smoothstep(.75, 1., abs(s)));
    float n = fbm(vec2(t*5., s*3.)+vC.xy*40.), n2 = fbm(vec2(t*8., s*7.)+vC.yz*30.);
    alb *= .78+.45*n;
    alb = mix(alb, alb*vec3(1.45, 1.38, 1.2)+.025, max(mid, sv*.55)*.8);
    N = normalize(N+cross(N, vec3(0, 0, 1))*(x*sv*1.1)+(vec3(n2, n, n2*n*2.)-.5)*.45);
    float old = k>3.5?.05:step(.7, fract(vC.x*91.))*.05;
    float br = smoothstep(.66, .80, n2*.75+n*.25+old+.13*smoothstep(.72, 1., max(abs(s), t)));
    alb = mix(alb, vec3(.15, .085, .03), br*.6);
  } else if(k<.5) {
    alb *= 1.+.35*(1.-smoothstep(.02, .12, abs(s)))-.12*smoothstep(.6, 1., abs(s));
  } else if(k<2.5&&k>1.5) {
    alb = mix(alb, alb*vec3(1.1, .75, 1.), 1.-smoothstep(.0, .45, t));
  }
  if (uFall>.5&&(k<.2||k>2.55&&k<3.5)) {
    float z = fbm(vP.xz*1.5+9.)+(fract(vC.x*97.)-.5)*.30;
    float wm = smoothstep(.43, .60, z);
    vec3 wc = k<.2?mix(vec3(.34, .115, .012), vec3(.36, .032, .012), smoothstep(.3, .7, fract(vC.y*71.))):vec3(.27, .165, .030);
    alb = mix(alb, wc*(.7+.6*fract(vC.z*53.)), wm*(k<.2?.86:.62));
  }
  float nl = dot(N, LD);
  if (back>.5) {
    N = -N;
    nl = -nl;
    alb = mix(alb, alb*1.05+.012, .6);
  }
  float sh = uMode == 2?.7:shad(vP+N*.006, .0016);
  if (k>1.5&&k<2.5||k>.2&&k<.5)sh = mix(sh, 1., .42);
  float sun = vG*sh*(1.-uWet);
  float sn = 0.;
  if (uSnow>.5&&(k<1.5||k>2.55)&&k<3.5) {
    sn = snowK(vP, N.y*.80+vAO*.34-.16, k<.2?.36:k>2.65&&k<2.75?.60:.40);
    alb = mix(alb, SNOW, sn);
    N = normalize(mix(N, vec3(0, 1, 0), sn*.55));
    nl = mix(nl, max(dot(N, LD), 0.), sn);
  }
  vec3 amb = mix(vec3(.46, .54, .45), vec3(.66, .75, .77), uWet)*(.62+.38*N.y)*vAO*uAmbC;
  if (k>1.5&&k<2.5)amb *= vec3(1.42, 1.20, 1.27);
  vec3 c = alb*(amb+sun*max(nl, 0.)*vec3(3.3, 3.05, 2.5)*uSunC+lamps(vP, N)*(big>.5?.75:1.6)*(k>1.5&&k<2.5?.45:1.));
  vec3 tr = alb*alb*vec3(3.3, 3.4, 1.5)+alb*vec3(.55, .56, .20);
  if (k>1.5&&k<2.5)tr = alb*1.25;
  tr *= 1.-sn;
  c += tr*max(-nl, 0.)*sun*(big>.5?2.5:1.9)*uSunC;
  vec3 H = normalize(LD+V);
  float g = big>.5?22.:16.;
  c += pow(max(dot(N, H), 0.), g)*sun*(big>.5?.75:.22)*vec3(1., .97, .9)*uSunC;
  float fr = pow(1.-max(dot(N, V), 0.), 4.);
  c += (mix(.018, .010, uWet)+fr*.12)*mix(vec3(.5, .62, .6), vec3(1.0, 1.15, 1.2), uWet)*vAO*uAmbC;
  c = mix(c, c*c*.35+c*.95, uWet);
  if (uWet>.01) {
    c += pow(max(dot(N, normalize(vec3(.1, 1., .2)+V)), 0.), 40.)*.28*uWet*vAO*uAmbC;
  }
  c = tone(c);
  if (uMode == 0)c = mist(c, vP);
  o = vec4(c, 1);
}
`,
);

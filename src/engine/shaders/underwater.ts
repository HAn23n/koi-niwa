/** The underwater view. */
import { prog } from '@/engine/gpu';
import { CAM, LGT, NOISE, QUAD, UWG } from '@/engine/shaders/chunks';
import { SIM_H, SIM_W } from '@/engine/shaders/waves';

export const underProgram = prog(
  QUAD,
  `
in vec2 v;
out vec4 o;
uniform sampler2D uFish, uH, uSdf;
uniform float uT, uWet, uExp, uNight, uFall, uSnow, uSakT, uMoss;
uniform vec3 uSkyC;
` +
    CAM +
    NOISE +
    LGT +
    UWG +
    `
vec2 vg_(vec2 p) {
  float e = .05;
  return vec2(vn(p+vec2(e, 0))-vn(p-vec2(e, 0)), vn(p+vec2(0, e))-vn(p-vec2(0, e)))/(2.*e);
}
float caus(vec2 p) {
  vec2 c = p*4.6;
  c += vec2(vn(c*.6+uT*.42), vn(c*.6-uT*.38+9.))*2.3;
  return pow(1.-smoothstep(0., .17, abs(vn(c+uT*.24)-.5)), 2.);
}
float bed(vec2 p) {
  vec2 g = (p-GR.xy)/GR.zw;
  float sd = (texture(uSdf, g).r-.5)*2.;
  return -.56*smoothstep(-.02, .46, sd)+.035*(vn(p*5.)-.5);
}
void main() {
  vec2 sc = vec2(v.x, 1.-v.y), uv = uRect.xy+sc*uRect.zw;
  vec3 rd = normalize(rayOf(uv)), ro = uCP;
  vec3 wc = wcol(rd), c = wc;
  float tS = rd.y>.004?-ro.y/rd.y:9., t = .06, hit = 1.;
  for (int i = 0; i<34; i++) {
    vec3 p = ro+rd*t;
    if (t>tS||t>6.5) {
      hit = 0.;
      break;
    }
    float h = p.y-bed(p.xz);
    if (h<.004)break;
    t += max(h*.55, .018+t*.006);
  }
  if (hit>.5) {
    vec3 p = ro+rd*t;
    float n = fbm(p.xz*7.), n2 = fbm(p.xz*23.);
    vec2 q = p.xz*17.+(n2-.5)*.7, i = floor(q);
    float a = 9., id = 0.;
    for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
      vec2 g = vec2(x, y), h = h2(i+g);
      float dd = length(g+.2+.6*h-fract(q))/(.55+.6*h.x);
      if (dd<a) {
        a = dd;
        id = h1(i+g+2.);
      }
    }
    vec3 b = mix(vec3(.10, .085, .045), vec3(.27, .215, .125), n*.6+n2*.4);
    b *= mix(1., .65+.8*id, 1.-smoothstep(.45, .62, a));
    b *= mix(.65, 1.08, smoothstep(.85, .45, a));
    b = mix(b, mix(vec3(.030, .075, .014), vec3(.085, .16, .030), n2), smoothstep(.42, .62, fbm(p.xz*2.2+60.)+.25*smoothstep(-.42, -.1, p.y))*(.35+.6*uMoss));
    c = b*(uAmbC*.42+uSunC*(.32+1.35*caus(p.xz))*(1.-.8*uWet)+uAmbC*.4*uWet+lamps(vec3(p.x, -.05, p.z), vec3(0, 1, 0))*1.4);
    c = mix(wc, c, exp(-t*vec3(.58, .36, .44)));
  } else if(rd.y>.004&&tS<7.5) {
    vec3 p = ro+rd*tS;
    vec2 g = (p.xz-GR.xy)/GR.zw, e = 1./vec2(${SIM_W}., ${SIM_H}.);
    vec2 dh = vec2(texture(uH, g+vec2(e.x, 0)).x-texture(uH, g-vec2(e.x, 0)).x, texture(uH, g+vec2(0, e.y)).x-texture(uH, g-vec2(0, e.y)).x)/(2.*GR.zw*e);
    dh = dh/(1.+length(dh)*1.4);
    vec2 s = dh*.9+vg_(p.xz*3.+uT*.25)*.05+vg_(p.xz*vec2(7., 11.)-uT*.4)*.045+vg_(p.xz*19.+uT*.7)*.02;
    float nd = dot(rd, normalize(vec3(-s.x*1.7, 1., -s.y*1.7)));
    float win = smoothstep(.20, .42, nd);
    vec3 fo = mix(vec3(.10, .20, .05), vec3(.34, .09, .03), uFall);
    fo = mix(fo, vec3(.50, .55, .60), uSnow);
    fo = mix(fo, vec3(.62, .34, .42), uSakT);
    float lv = smoothstep(.42, .60, fbm(p.xz*2.2+s*7.));
    vec3 up = mix(fo*(uAmbC+uSunC*.5), uSkyC*1.55, lv);
    vec3 ti = wc*1.35+vec3(.16, .26, .20)*caus(p.xz*.8+s*2.)*(uSunC*.55+uAmbC*.1);
    c = mix(ti, up, win);
    c += lamps(vec3(p.x, -.03, p.z), vec3(0, 1, 0))*.55*win;
    c += uSunC*pow(max(nd, 0.), 14.)*2.2*(1.-uWet);
    c = mix(wc, c, exp(-tS*vec3(.46, .28, .34)));
  }
  float an = rd.x/max(-rd.z, .2);
  float ry = vn(vec2(an*13.+rd.y*3.+uT*.07, uT*.10))*vn(vec2(an*31.-rd.y*2.-uT*.09, 4.+uT*.06));
  c += uSunC*vec3(.62, .95, .72)*smoothstep(.20, .62, ry)*smoothstep(-.42, .40, rd.y)*.17*(1.-uWet*.8);
  vec4 f = texture(uFish, v);
  if (f.a>.002) {
    vec3 fc = f.rgb/f.a;
    fc *= fc;
    c = mix(c, fc, f.a);
  }
  c = sqrt(clamp(c, 0., 1.));
  c *= uExp;
  vec2 vq = sc-.5;
  c *= 1.-dot(vq, vq)*.75;
  c += (h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/160.;
  o = vec4(c, 1);
}
`,
);

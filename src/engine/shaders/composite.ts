/** Final image: water surface, refraction, reflection, mist and grading. */
import { prog } from '@/engine/gpu';
import { CAM, LGT, MIST, NOISE, PET, QUAD, WAVE } from '@/engine/shaders/chunks';

export const mainProgram = prog(
  QUAD,
  `
in vec2 v;
out vec4 o;
uniform sampler2D uScene, uRefl, uSdf, uFish, uShade;
uniform float uT, uWet, uFlash, uExp, uRain, uNight;
uniform vec3 uSkyC;
uniform float uDuck, uRaft, uMoon;
uniform vec4 uBr;
uniform vec2 uDrift;
uniform float uLow;
uniform vec2 uSim;
` +
    CAM +
    WAVE +
    NOISE +
    LGT +
    MIST +
    PET +
    `
vec2 vnG(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.-2.*f), du = 6.*f*(1.-f);
  float a = h1(i), b = h1(i+vec2(1, 0)), c = h1(i+vec2(0, 1)), d = h1(i+vec2(1, 1));
  return du*vec2(mix(b-a, d-c, u.y), mix(c-a, d-b, u.x));
}
vec2 ambient(vec2 p, float t) {
  /* Slope of the small natural ripples */
  vec2 s = vec2(0);
  vec2 w = vec2(vn(p*1.3+t*.13), vn(p*1.3+8.-t*.11))*1.4;
  s += vnG(p*3.1+w+vec2(t*.22, t*.31))*.026;
  s += vnG(vec2(p.x*4.6, p.y*8.5)+w*1.7+vec2(-t*.42, t*.5))*vec2(.022, .034);
  s += vnG(vec2(p.x*10., p.y*19.)+w*2.2+vec2(t*.5, -t*.9))*vec2(.014, .026);
  s += vnG(vec2(p.x*21., p.y*40.)+w*3.+vec2(-t*.8, t*1.3))*vec2(.006, .011);
  return s;
}
vec3 floorCol(vec2 uv, vec2 P, float d, out float shal) {
  /* Pond bed: deep is dark green, the shallow lower left corner shows gravel and leaves */
  float n = fbm(P*1.6+5.), n2 = fbm(P*9.);
  shal = (1.-smoothstep(.10, .27, uv.x+(n-.5)*.10))*smoothstep(.60, .80, uv.y+(n-.5)*.10);
  vec3 deep = mix(vec3(.010, .020, .013), vec3(.030, .044, .020), smoothstep(.35, .95, uv.y)*.8+n*.25);
  deep *= mix(.45, 1., smoothstep(.0, .55, d));
  vec3 mid = mix(deep, vec3(.060, .058, .018), smoothstep(.45, .75, n)*smoothstep(.45, .85, uv.y)*.55);
  if (shal<.003)return mid;
  vec3 b = mix(vec3(.065, .043, .012), vec3(.20, .135, .040), n2);
  vec2 q = P*19.+(n2-.5)*.7;
  vec2 i = floor(q);
  float a = 9.;
  float id = 0.;
  for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
    vec2 g = vec2(x, y), h = h2(i+g);
    vec2 dv = (g+.2+.6*h-fract(q));
    float an0 = h.y*6.28;
    dv = mat2(cos(an0), sin(an0), -sin(an0), cos(an0))*dv;
    float dd = length(dv*vec2(1., 1.2+h.x*.9))/(.55+.6*h.x);
    if (dd<a) {
      a = dd;
      id = h1(i+g+2.);
    }
  }
  b *= mix(1., .6+.75*id, (1.-smoothstep(.45, .62, a))*.75);
  b *= mix(.72, 1.05, smoothstep(.85, .5, a));
  b = mix(b, vec3(.085, .075, .02), smoothstep(.45, .7, fbm(P*3.2+30.))*.6);
  b = mix(b, mix(vec3(.022, .050, .008), vec3(.060, .105, .016), n2), smoothstep(.40, .60, fbm(P*2.4+60.))*uMoss*.72);
  q = P*4.2;
  i = floor(q);
  vec2 h = h2(i+9.);
  vec2 l = fract(q)-.3-.4*h;
  float an = h.x*6.28;
  l = mat2(cos(an), sin(an), -sin(an), cos(an))*l;
  float le = length(l*vec2(1., 1.35));
  b = mix(b, mix(vec3(.34, .13, .022), vec3(.17, .10, .025), h.y)*(.8+.5*n2), (1.-smoothstep(.19, .215, le))*step(.62, h.x));
  return mix(mid, b, shal);
}
void main() {
  vec2 sc = vec2(v.x, 1.-v.y);
  vec2 uv = uRect.xy+sc*uRect.zw;
  vec4 sn = texture(uScene, v);
  vec3 rd = rayOf(uv);
  rd.y = min(rd.y, -.006);
  vec2 P = uCP.xz+rd.xz*(-HC/rd.y);
  float dist = length(vec3(P.x-uCP.x, HC, P.y-uCP.z));
  vec2 mu = mainUV(P);
  vec3 col = sn.rgb;
  if (sn.a<.996) {
    vec2 g = (P-GR.xy)/GR.zw;
    vec2 e = uSim;
    vec2 dh = vec2(wave(g+vec2(e.x, 0))-wave(g-vec2(e.x, 0)), wave(g+vec2(0, e.y))-wave(g-vec2(0, e.y)))/(2.*GR.zw*e);
    dh = dh/(1.+length(dh)*1.4);
    float bg = 0.;
    if (uBr.w>.01) {
      vec2 bv = P-uBr.xy;
      float bd = length(bv), bz = (bd-uBr.z)/.050;
      bg = exp(-bz*bz);
      dh = mix(dh, dh*.35, uBr.w*smoothstep(uBr.z+.1, uBr.z-.1, bd));
      dh += bv/max(bd, .01)*bz*bg*.55*uBr.w;
      bg = (bg+.16*smoothstep(uBr.z+.02, uBr.z-.25, bd))*uBr.w;
    }
    float calm = mix(.45, 1., smoothstep(.02, .35, mu.x))*mix(.35, 1., smoothstep(.33, .5, mu.y));
    /* The slope of the water in the garden, and as the camera sees it */
    vec2 sw = ambient(P, uT)*calm*(1.-.25*uWet)+dh*.75;
    vec2 s = toView(sw);
    vec2 rf = vec2(s.x, s.y*.75)*min(F/dist, 820.)*.13/vec2(2048., 1152.);
    vec2 fu = uv-rf;
    vec3 rf3 = rayOf(fu);
    rf3.y = min(rf3.y, -.006);
    vec2 FP = uCP.xz+rf3.xz*(-HC/rf3.y);
    float sd = (texture(uSdf, g).r-.5)*2.;
    vec2 fs = (fu-uRect.xy)/uRect.zw;
    fs.y = 1.-fs.y;
    float shal;
    vec3 fl = floorCol(mainUV(FP), FP, sd, shal);
    float under = smoothstep(.66, .95, P.x)*smoothstep(-3.0, -2.75, P.y)*(1.-smoothstep(-2.38, -2.05, P.y))*(1.-uFree);
    fl *= 1.-.8*under;
    vec2 cq = P*5.+sw*3.;
    cq += vec2(vn(cq*.6+uT*.4), vn(cq*.6-uT*.36+9.))*2.4;
    float ca = pow(1.-smoothstep(0., .15, abs(vn(cq+uT*.22)-.5)), 2.);
    fl *= 1.+ca*.75*(shal+.12)*(1.-uWet);
    fl *= 1.-.55*texture(uShade, fs).r*(1.-.6*uWet)*vec3(1);
    vec3 lit = mix(uAmbC*.5+uSunC*.5, uAmbC, uWet);
    fl = mix(fl*1.25, fl*vec3(1.05, 1.2, 1.2), uWet);
    {
      vec3 lm = lamps(vec3(FP.x, .0, FP.y), vec3(0, 1, 0));
      fl = fl*(lit+lm*2.4)+vec3(.016, .013, .007)*lm;
    }
    vec4 fi = texture(uFish, fs);
    vec3 fc = fi.a>.001?fi.rgb/fi.a:vec3(0);
    fc *= fc;
    vec3 w = mix(fl, fc, fi.a);
    /* Reflection: sample the leaves and the sky along the direction the water mirrors */
    float bn = fbm(P*vec2(.9, 1.2)+sw*3.+20.);
    vec3 br = mix(vec3(.17, .20, .095)*lit, uSkyC, smoothstep(.30, .58, bn+(mu.y-.62)*.45));
    br *= mix(.12, 1., smoothstep(.36, .56, mu.y+(bn-.5)*.12));
    br *= 1.-.75*under;
    vec2 ru = (uv+vec2(s.x*1.1, -abs(s.y)*.5+s.y*.9)*vec2(.16, .30)-uRect.xy)/uRect.zw;
    ru.y = 1.-ru.y;
    vec4 mr = texture(uRefl, ru);
    vec3 mc = mr.a>.01?mr.rgb/mr.a:vec3(0);
    mc = min(mc*mc, vec3(1.));
    vec2 en = P*vec2(1.9, 3.0)+sw*vec2(16., 34.)+vec2(3., 1.);
    float ev = fbm(en*1.15);
    float gl = smoothstep(.505, .635, ev+s.y*1.3);
    float gl2 = smoothstep(.42, .60, ev);
    float cosv = -rd.y/length(rd);
    float fre = .02+.98*pow(1.-cosv, 5.);
    vec3 refl = br*(gl*.60+gl2*.09)*(1.-shal*.72);
    float k = clamp(gl*.55+gl2*.08, 0., 1.)*(1.-shal*.7);
    vec3 dry = w*(1.-k*mix(.62, .35, fi.a))+refl*mix(1., .42, fi.a);
    float skyv = smoothstep(.30, .72, ev+s.y*1.5);
    vec3 grey = vec3(.50, .57, .60)*uAmbC*mix(.42, 1., smoothstep(.05, .45, dot(br, vec3(.5))*2.));
    dry = mix(dry, w*(mix(.86, .95, fi.a)-min(fre*.7, .6))+mc*(mix(.36, .16, fi.a)+min(fre*.9, .55)), mr.a);
    vec3 rn = w*.80*(1.-skyv*.30)+grey*(.05+skyv*.30)*(.5+fre*6.)*(1.-shal*.45);
    rn += vec3(.55, .62, .80)*skyv*uFlash*.34;
    rn = mix(rn, w*.9+mc*.30+grey*.03, mr.a*.8);
    vec3 c = mix(dry, rn, uWet);
    /* Wave crests */
    float crest = dot(toView(dh), vec2(-.35, .94));
    vec3 li = mix(vec3(.62, .70, .72)*mix(uSkyC*1.3, lit, .5), vec3(.50, .56, .59)*uAmbC, uWet);
    c += li*max(crest, 0.)*mix(.55, .62, uWet)*(.35+dot(br, vec3(.5)));
    c *= 1.-clamp(-crest*.9, 0., .5);
    vec3 Nn = normalize(vec3(-sw.x*2.2, 1., -sw.y*2.2));
    vec3 L = normalize(vec3(-.42, 1., -.95)), Vv = normalize(-rd);
    c += pow(max(dot(Nn, normalize(L+Vv)), 0.), 2600.)*vec3(.9, .85, .72)*uSunC*(1.-uWet)*smoothstep(.12, .5, dot(br, vec3(.4)));
    c += mc*smoothstep(.30, .75, mc.r)*mr.a*.95*uLampK+mr.rgb*mr.rgb*(1.-mr.a)*.7;
    if (uNight>.01&&uWet<.99) {
      vec2 md = (uv-vec2(.455, .70)+s*vec2(.10, .20))*vec2(1.7778, 1.);
      float ml = length(md);
      float ok = uNight*(1.-uWet)*(1.-mr.a)*(1.-fi.a*.75);
      /* The edge of daylight runs from pole to pole: lit on the right while waxing, on the left while waning */
      vec2 mn = md/.0325;
      float turn = cos(uMoon*6.28318), edge = turn*sqrt(max(0., 1.-mn.y*mn.y));
      float lit = smoothstep(-.12, .12, uMoon<.5?mn.x-edge:-mn.x-edge);
      float disc = 1.-smoothstep(.0300, .0335, ml);
      /* Seas on its face */
      disc *= 1.-.55*smoothstep(.40, .62, fbm(md*48.+7.))-.18*smoothstep(.016, .033, ml);
      float full = .5-.5*turn;
      /* Glints on the ripples below it */
      vec2 path = (uv-vec2(.455, .70))*vec2(1.7778, 1.);
      float glint = smoothstep(.62, .90, vn(vec2(uv.x*95., uv.y*330.-uT*.6)+s*22.))*exp(-path.x*path.x*620.)*smoothstep(.02, .05, path.y)*exp(-max(path.y, 0.)*13.);
      c += vec3(.95, .90, .76)*glint*.55*full*ok;
      c += (vec3(.50, .465, .385)*disc*mix(.035, 1., lit)+vec3(.55, .66, .90)*(exp(-ml*9.)*.085+exp(-ml*34.)*.10)*(.2+.8*full))*ok;
    }
    if (uRaft>.005||uDuck>.01) {
      vec2 fp = P+sw*.05-uDrift;
      float push = 1.-smoothstep(.10, .42, length(dh));
      float shr = 1.-smoothstep(.02, .36, sd);
      vec3 pl = lit*(.62+.5*smoothstep(.35, .65, fbm(P*1.5+3.)))+lamps(vec3(P.x, .01, P.y), vec3(0, 1, 0))*.9;
      if (uDuck>.01) {
        /* Duckweed */
        vec2 dp = P+sw*.045+vec2(uT*.0012, 0.);
        float dm = fbm(dp*vec2(2.1, 2.9)+31.);
        float dn = clamp(shr*1.15*smoothstep(.36, .58, dm)+smoothstep(.62, .72, dm)*.45*smoothstep(.75, .25, sd), 0., 1.)*uDuck*1.5*mix(.45, 1., push);
        if (dn>.02) {
          vec2 q = dp*62., i = floor(q), f = fract(q);
          float a = 0.;
          vec3 dc = vec3(0);
          for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
            vec2 g = vec2(x, y), id = i+g;
            if (h1(id+3.1)>dn)continue;
            vec2 h = h2(id+9.);
            float rr = .30+.22*h.x;
            float d = length(g+.2+.6*h-f);
            float m_ = 1.-smoothstep(rr-max(fwidth(q.x), .06), rr, d);
            if (m_>a) {
              a = m_;
              dc = mix(vec3(.10, .21, .022), vec3(.27, .40, .055), h.y)*(1.05-.5*d/rr*.5);
            }
          }
          c = mix(c, dc*pl*.95, a*.95);
        }
      }
      if (uRaft>.005) {
        /* Floating petals */
        float rf_ = fbm(fp*vec2(.95, 1.5)+7.);
        float dn = clamp((smoothstep(.53, .70, rf_)*.52+shr*.40+.025)*uRaft*mix(.30, 1., push), 0., .8);
        vec3 pc, pc2;
        if (uLow<.5) {
          float a2 = petals(fp*33.+11., dn*.6, pc2);
          c = mix(c, pc2*pl*.72, a2*.94);
        }
        float a1 = petals(fp*25., dn, pc);
        c = mix(c, pc*pl*.80, a1*.96);
      }
    }
    c += mix(vec3(.62, .80, .76), uSkyC*1.2, .35)*bg*.42*(.35+.65*sqrt(lit));
    if (uSnow>.5) {
      /* Thin ice along the shore */
      float e_ = sd+(fbm(P*2.6+3.)-.5)*.34;
      float ic = smoothstep(.20, .13, e_);
      if (ic>.003) {
        vec2 q = P*7.;
        float ck = smoothstep(.035, .0, abs(vn(q+vn(q*1.7)*1.3)-.5))*.8+smoothstep(.02, .0, abs(vn(q*2.3+9.)-.5))*.4;
        vec3 icl = mix(vec3(.24, .34, .42), vec3(.62, .72, .80), fbm(P*9.)*.55+smoothstep(.12, .0, e_)*.6);
        c = mix(c, icl*lit*(1.+ck*.4)+mc*mr.a*.12+lamps(vec3(P.x, 0., P.y), vec3(0, 1, 0))*icl*.6, ic*(.62+.3*smoothstep(.10, .02, e_)));
      }
    }
    c = sqrt(max(c, 0.));
    c = mist(c, vec3(P.x, 0., P.y));
    col = c*(1.-sn.a)+sn.rgb;
  }
  if (uWet>.01) {
    /* Rain streaks at four depths */
    vec2 sp = vec2(uv.x*1.7778, uv.y);
    float r = 0.;
    for (int i = 0; i<4; i++) {
      float fi = float(i);
      float z = mix(34., 11., fi/3.);
      vec2 q = sp;
      q.x += q.y*(.055+.008*fi);
      q = vec2(q.x*z*2.1, q.y*z*.16-uT*(2.5-.22*fi));
      q.y += h1(vec2(floor(q.x), fi))*17.;
      vec2 id = floor(q), f = fract(q);
      float h = h1(id+fi*31.);
      float x = abs(f.x-.2-.6*h1(id+5.));
      float L = .16+.16*h1(id+9.);
      float wd = max(.018+.006*fi, fwidth(q.x)*.7);
      r += step(clamp(.92-.5*uRain, .15, .9), h)*smoothstep(wd, 0., x)*smoothstep(0., .05, f.y)*smoothstep(L, L*.4, f.y)*(.13+.055*fi);
    }
    col = mix(col, vec3(.80, .86, .90)*(sqrt(uAmbC)*.95+.05), clamp(r, 0., .5)*uWet);
    float far = smoothstep(.45, .0, uv.y);
    col = mix(col, vec3(.47, .53, .54)*sqrt(uAmbC), far*.22*uWet);
  }
  if (uFlash>.004)col = mix(col, col*vec3(1.38, 1.46, 1.66)+vec3(.035, .045, .075), uFlash);
  if (uMist>.01) {
    /* Morning light and rays through the mist */
    col = mix(col, (col-.5)*.90+.5+vec3(.022, .014, -.012)*uSunC, uMist*.7*(1.-uNight));
    vec2 rv = uv-vec2(.12, -.55);
    float an = atan(rv.x, rv.y);
    float ry = vn(vec2(an*17.+uT*.03, uT*.05))*vn(vec2(an*39.-uT*.04, 3.+uT*.03));
    col += vec3(1., .86, .58)*sqrt(uSunC)*(1.-.45*uNight)*smoothstep(.22, .62, ry)*(1.-smoothstep(.15, 1., uv.y))*.24*uMist;
  }
  col *= uExp;
  vec2 vg = sc-.5;
  col *= 1.-dot(vg, vg)*mix(.22, .36, uWet);
  col += (h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/160.;
  o = vec4(col, 1);
}
`,
);

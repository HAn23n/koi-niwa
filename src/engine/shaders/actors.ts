/** Lotus, food, frog, insects, turtle, cat and bird. */
import { prog } from '@/engine/gpu';
import { CAM, LGT, MIST, NOISE, SCALES, UWG, WAVE } from '@/engine/shaders/chunks';
import { VISITORS } from '@/engine/shaders/visitors';

export const actorProgram = prog(
  `
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
out vec3 vP, vN;
out vec4 vU;
flat out vec4 vI;
uniform int uShadow;
uniform float uShell;
` +
    CAM +
    WAVE +
    `
uniform vec4 uPad[9];
void main() {
  vec3 p = aP, n = aN;
  if (aI.x<2.5&&aI.z>.5) {
    /* Lily pads are modelled around their own centre; aI.z says which pad, aI.w whether it turns with it */
    vec4 pad = uPad[int(aI.z-.5)];
    if (aI.w>.5) {
      mat2 turn = mat2(pad.z, pad.w, -pad.w, pad.z);
      p.xz = turn*p.xz;
      n.xz = turn*n.xz;
    }
    p.xz += pad.xy;
  }
  vec2 g = (p.xz-GR.xy)/GR.zw;
  p.y += clamp(wave(g), -.03, .03)*.9*smoothstep(.30, .08, p.y)*step(aI.x, 9.5);
  if (aI.x>9.5&&aI.x<10.5&&uShell>0.) {
    float pt = aU.w, ln = pt<.5?.072:pt<1.5?.045*smoothstep(.62, .05, aU.x)+.012:pt<2.5?.014:pt<3.5?.026*(1.-aU.x*.6):pt<4.5?.070:0.;
    p += (normalize(aN)+vec3(0., -.45, 0.)*uShell)*uShell*ln*.136;
  }
  /* Visitors carry the length of their fur themselves */
  if (aI.x>10.5&&uShell>0.)p += (normalize(aN)+vec3(0., -.40, 0.)*uShell)*uShell*aI.z;
  vP = p;
  vN = n;
  vU = aU;
  vI = aI;
  if (uShadow == 1) {
    p.xz += vec2(.12, .02);
    p.y = -.3;
  }
  if (uShadow == 2)p.y = -p.y;
  gl_Position = proj(p);
}
`,
  `
in vec3 vP, vN;
in vec4 vU;
flat in vec4 vI;
out vec4 o;
uniform int uShadow;
uniform float uT, uWet, uNight;
uniform vec2 uFace;
uniform float uShell, uSun;
` +
    NOISE +
    SCALES +
    LGT +
    UWG +
    MIST +
    `
float goboC(vec3 p) {
  vec2 q = p.xz-uL.xz/uL.y*p.y;
  float n = fbm(q*1.25+vec2(4.+uT*.012, 1.7));
  float b = .13*smoothstep(.5, .9, q.x)*smoothstep(-3.2, -2.9, q.y)*smoothstep(-1.9, -2.2, q.y)+.04*smoothstep(.4, 1.4, q.x)*smoothstep(-4.8, -5.2, q.y);
  return smoothstep(.41, .54, n+b)*uSun;
}
/* Raises a surface by h metres, for detail finer than the model */
vec3 bump(vec3 N, float h) {
  vec3 dx = dFdx(vP), dy = dFdy(vP), a = cross(dy, N), b = cross(N, dx);
  float det = dot(dx, a);
  vec3 g = sign(det)*(dFdx(h)*a+dFdy(h)*b);
  return normalize(abs(det)*N-g);
}
/* Plates of a turtle shell seen from above: distance to the nearest seam, brightness, angle and number of the plate */
vec4 scutes(vec2 p) {
  float az = abs(p.y), rim = length(p/vec2(.99, .79-.05*p.x));
  float zig = abs(fract(p.x*2.6+.30)-.5)*2., spine = .165+.085*(1.-zig);
  float d, id;
  vec2 mid;
  if (rim>.845) {
    float a = atan(p.y/.79, p.x)/6.28318*24., f = fract(a);
    d = min(min(f, 1.-f)*.24, rim-.845);
    id = floor(a)+40.;
    mid = vec2(cos((floor(a)+.5)/24.*6.28318), sin((floor(a)+.5)/24.*6.28318))*vec2(.95, .76);
  } else if(az<spine) {
    float f = fract(p.x*2.6-.20);
    d = min(min(f, 1.-f)/2.6, (spine-az)*.85);
    id = floor(p.x*2.6-.20);
    mid = vec2((id+.5+.20)/2.6-.12, 0.);
  } else {
    float x = p.x*(1.-.22*(az-.2))*2.6+.30, f = fract(x);
    d = min(min(f, 1.-f)/2.6, min((az-spine)*.85, (.845-rim)*.78));
    id = floor(x)+(p.y>0.?10.:20.);
    mid = vec2((floor(x)+.5-.30)/2.6-.10, sign(p.y)*.42);
  }
  vec2 v = p-mid;
  return vec4(d, h1(vec2(id, 5.)), atan(v.y, v.x)*2., id);
}
` +
    VISITORS +
    `
void main() {
  if (uUnder>.5&&vP.y>.03&&vI.x<7.)discard;
  if (uShadow == 1) {
    o = vec4(1);
    return;
  }
  vec3 V = normalize(uCP-vP), N = normalize(vN);
  if (dot(N, V)<0.)N = -N;
  vec3 L = uL;
  vec3 c;
  float spec = .0, g = 30., al = 1.;
  float sd = vI.y;
  if (vI.x<.5) {
    /* Lily pad */
    float r = vU.x, a = vU.y;
    float k = 11.;
    float va = abs(fract(a/6.2831853*k+.5)-.5)/k*6.2831853*r;
    float vein = 1.-smoothstep(.004, .020, va);
    float fork = 0.;
    {
      float a2 = abs(fract(a/6.2831853*k)-.5)/k*6.2831853;
      fork = (1.-smoothstep(.003, .014, abs(a2-(r-.55)*.28)*r))*step(.55, r);
    }
    vein = max(vein, fork*.6)*(1.-smoothstep(.85, 1., r)*.7);
    float n = fbm(vP.xz*22.+sd*9.);
    c = mix(vec3(.050, .105, .022), vec3(.115, .19, .040), n);
    c = mix(c, vec3(.24, .25, .06), smoothstep(.5, .8, fbm(vP.xz*9.+sd*50.))*.6);
    c = mix(c, vec3(.20, .27, .09), vein*.30);
    c = mix(c, vec3(.30, .13, .06), smoothstep(.975, 1., r)*.45);
    c *= .72+.5*fbm(vec2(a*2., r*2.5)+sd*20.);
    c = mix(c, vec3(.3, .36, .14), 1.-smoothstep(.02, .05, r));
    N = normalize(N+vec3(n-.5, 0, fbm(vP.xz*22.+40.)-.5)*.5);
    spec = .10;
    g = 9.;
    vec2 dc = vP.xz*26.+sd*3.;
    vec2 id = floor(dc);
    vec2 h = h2(id);
    vec2 q = fract(dc)-.25-.5*h;
    float rad = .10+.13*h.x;
    float dd = length(q);
    if (h.y>.74-.25*uWet&&r<.9&&dd<rad) {
      float z = sqrt(1.-dd*dd/rad/rad);
      N = normalize(vec3(q.x/rad, z*.9, q.y/rad));
      spec = .9;
      g = 60.;
      c *= 1.12;
    }
  } else if(vI.x<1.5) {
    /* Petal */
    float t = vU.x;
    c = mix(vec3(.97, .86, .84), vec3(.86, .42, .58), smoothstep(.2, 1., t));
    c *= .95+.05*sin(vU.y*26.);
    c = c*c;
    c *= .55+.5*t;
    c *= .95;
    spec = .1;
  } else if(vI.x<2.5) {
    c = vec3(.85, .52, .06);
    c *= .7+.6*h1(floor(vU.xy*40.));
  } else if(vI.x<3.5) {
    c = vec3(.30, .14, .045)*(.8+.5*h1(floor(vP.xz*300.)));
    spec = .25;
  } else if(vI.x<4.5) {
    /* Frog */
    float n = fbm(vU.xy*vec2(7., 9.)+3.);
    if (vU.z<.5) {
      c = mix(vec3(.085, .16, .025), vec3(.15, .245, .045), n);
      c = mix(c, vec3(.03, .05, .012), .85*smoothstep(.54, .66, fbm(vU.xy*vec2(9., 13.)+8.)));
      c = mix(vec3(.50, .50, .28), c, smoothstep(-.35, .15, vU.w));
    } else if(vU.z<1.5) {
      c = vec3(.55, .40, .07);
      c = mix(c, vec3(.004), step(abs(vU.x-.5), .30)*step(vU.y, .62));
    } else {
      c = mix(vec3(.085, .15, .025), vec3(.15, .23, .045), n);
      c *= 1.-.45*smoothstep(.55, .66, fbm(vec2(vU.x*8., vU.y*3.)+6.));
    }
    spec = .5;
    g = 34.;
  } else if(vI.x<5.5) {
    /* Butterfly wing */
    float e = vU.x, a = vU.y;
    vec3 b1 = sd<.5?vec3(.86, .36, .04):vec3(.88, .86, .62);
    vec3 dk = vec3(.018, .014, .012);
    c = b1*(.8+.3*(1.-e));
    float vein = smoothstep(.10, .03, abs(fract(a*7.)-.5))*step(.2, e);
    c = mix(c, dk, vein*(sd<.5?.85:.25));
    float bor = smoothstep(sd<.5?.74:.86, sd<.5?.80:.93, e+.05*sin(a*40.));
    c = mix(c, dk, bor);
    if (sd<.5)c = mix(c, vec3(.5), bor*step(length(vec2(fract(a*13.)-.5, (e-.9)*9.)), .25));
    c += b1*.10*uAmbC;
  } else if(vI.x<6.5) {
    c = sd<.5?vec3(.62, .045, .02):vec3(.05, .035, .02);
    if (vU.z>.5)c = vec3(.20, .02, .015);
    c *= .85+.3*step(.5, fract(vU.x*9.));
    spec = .7;
    g = 40.;
  } else if(vI.x>10.5) {
    paintVisitor(c, N, spec, g, al);
  } else if(vI.x>9.5) {
    /* Cat: coat and face are painted from positions on the body */
    vec3 q = vU.xyz;
    float pt = vU.w, az = abs(q.z);
    float nz = fbm(q.xz*3.1+q.y*2.3+4.), fu = fbm(q.zx*vec2(30., 17.)+q.y*23.);
    vec3 wt = vec3(.70, .655, .585), ba, sp, ir;
    float tab = 1.;
    if (sd<.5) {
      ba = vec3(.56, .285, .105);
      sp = vec3(.30, .115, .032);
      ir = vec3(.42, .50, .10);
    } else if(sd<1.5) {
      ba = vec3(.026, .023, .022);
      sp = ba;
      ir = vec3(.85, .52, .05);
      tab = 0.;
    } else if(sd<2.5) {
      ba = wt;
      sp = wt;
      ir = vec3(.36, .52, .16);
      tab = 0.;
    } else if(sd<3.5) {
      ba = vec3(.275, .245, .210);
      sp = vec3(.070, .060, .052);
      ir = vec3(.45, .52, .14);
    } else if(sd<4.5) {
      ba = wt;
      sp = wt;
      ir = vec3(.12, .40, .72);
      tab = 0.;
    } else if(sd<5.5) {
      ba = vec3(.62, .50, .36);
      sp = ba;
      ir = vec3(.10, .38, .78);
      tab = 0.;
    } else if(sd<6.5) {
      ba = vec3(.030, .028, .032);
      sp = ba;
      ir = vec3(.50, .60, .10);
      tab = 0.;
    } else {
      ba = vec3(.46, .29, .125);
      sp = vec3(.060, .033, .016);
      ir = vec3(.40, .55, .16);
    }
    if (uFace.y>.5)ir = uFace.y<1.5?vec3(.86, .55, .05):uFace.y<2.5?vec3(.30, .56, .10):uFace.y<3.5?vec3(.10, .40, .78):vec3(.72, .24, .03);
    float st = 0., w = 0.;
    float L_ = .0;
    if (pt<.5) {
      st = smoothstep(.35, .75, sin(q.x*10.5+az*1.6+nz*2.2))*smoothstep(.45, .85, q.y);
      w = max(smoothstep(.55, .80, q.x+(nz-.5)*.3)*smoothstep(1.05, .75, q.y), smoothstep(.34, .16, q.y));
    } else if(pt<1.5) {
      st = smoothstep(.45, .80, cos(q.z*30.))*smoothstep(.32, .24, az)*smoothstep(.24, .34, q.y)*smoothstep(-.35, .0, q.x);
      st = max(st, smoothstep(.5, .8, sin(q.y*24.+1.))*smoothstep(.50, .60, az)*smoothstep(.12, .0, q.y));
      w = smoothstep(1.12, .92, length(vec2(q.z/.21, (q.y+.19)/.155)))*step(.1, q.x);
      w = max(w, smoothstep(.075, .045, az-.10*smoothstep(.1, -.15, q.y))*smoothstep(.30, .10, q.y)*step(.1, q.x)*(sd<.5||sd>1.5&&sd<2.5?1.:0.));
      w = max(w, smoothstep(-.24, -.34, q.y));
    } else if(pt<2.5)w = 0.;
    else if(pt<3.5) {
      st = smoothstep(.4, .7, sin(q.x*21.));
      w = smoothstep(.58, .70, q.x);
    } else {
      st = smoothstep(.2, .5, sin(q.x*32.));
      w = smoothstep(.84, .90, q.x)*(sd>2.5?0.:1.);
    }
    if (sd>6.5&&pt<.5) {
      vec2 k = vec2(q.x, q.y+az*.8)*vec2(4.3, 5.);
      k.x += .5*mod(floor(k.y), 2.);
      vec2 ki = floor(k), kh = h2(ki+3.);
      float kd = length((fract(k)-.5-(kh-.5)*.28)*vec2(1., 1.25))+(nz-.5)*.12;
      st = smoothstep(.36, .29, kd)*smoothstep(.25, .45, q.y);
      c = mix(ba, sp, st);
      c = mix(c, vec3(.33, .155, .05), smoothstep(.21, .14, kd)*st);
    } else c = mix(ba, sp, st*tab*.85);
    if (sd>1.5&&sd<2.5) {
      float a1, a2;
      if (pt<.5) {
        a1 = length((q-vec3(-.72, .95, -.32))/vec3(.52, .5, .52));
        a2 = min(length((q-vec3(.12, 1.1, .35))/vec3(.38, .5, .42)), length((q-vec3(-1.0, .7, .55))/vec3(.34, .4, .4)));
      } else if(pt<1.5) {
        a1 = length((q-vec3(.0, .42, -.42))/vec3(.62, .42, .42));
        a2 = length((q-vec3(-.02, .45, .46))/vec3(.62, .40, .40));
      } else if(pt<2.5) {
        a1 = q.z<9.?2.:2.;
        a2 = 2.;
        c = vI.z<0.?c:mix(vec3(.53, .245, .075), vec3(.035, .031, .032), step(0., q.z-10.));
      } else {
        a1 = pt>3.5?abs(q.x-.32)/.22:2.;
        a2 = pt>3.5?abs(q.x-.72)/.16:2.;
      }
      float e_ = (nz-.5)*.5;
      c = mix(c, vec3(.53, .245, .075), smoothstep(1.06, .96, a1+e_));
      c = mix(c, vec3(.035, .031, .032), smoothstep(1.06, .96, a2+e_));
    }
    if (sd>.5&&sd<1.5)w = pt<.5?smoothstep(.66, .84, q.x)*smoothstep(.62, .45, q.y)*smoothstep(.34, .2, az):0.;
    if (!(sd>1.5&&sd<2.5&&(pt<2.5)))c = mix(c, wt, w);
    else c = mix(c, wt, w*step(.5, pt));
    if (sd>4.5&&sd<5.5) {
      float dk = pt<.5?smoothstep(.55, .2, q.y)*.25+smoothstep(.2, -1.2, q.x)*.25:pt<1.5?smoothstep(1.15, .55, length(vec2(q.z/.52, (q.y+.05)/.36)))*step(.0, q.x):pt<2.5?1.:pt<3.5?smoothstep(.1, .6, q.x):.95;
      c = mix(ba, vec3(.095, .050, .032), dk*.93);
    }
    if (sd>5.5&&sd<6.5) {
      float tw_ = pt<.5?smoothstep(.50, .72, q.x+(nz-.5)*.15)*smoothstep(.42, .28, az):pt<1.5?w*smoothstep(-.02, -.06, q.y-.05*step(az, .05)):pt<2.5?0.:pt<3.5?smoothstep(.60, .72, q.x):smoothstep(.90, .95, q.x);
      c = mix(ba, wt, tw_);
    }
    if (pt<4.5) {
      float sn_ = vn(q.xz*vec2(25., 44.)+q.y*21.)*.55+vn(q.zy*vec2(43., 24.)-q.x*18.+7.)*.45;
      if (pt>2.5)sn_ = mix(.5, vn(vec2(q.x*30., q.y*16.)), .45);
      if (uShell>0.) {
        if (pt>.5&&pt<1.5&&q.x>.2&&(length(vec2(az-.235, q.y-.06))<.15||length(vec2(az, q.y+.10))<.10))discard;
        al = smoothstep(.22+.42*uShell, .36+.42*uShell, sn_)*(1.-.35*uShell);
        if (al<.03)discard;
      }
      c *= mix(.62, 1.12, uShell)*(.80+.40*sn_);
      c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .94)*vec3(1.07, 1., .93);
      float oc = pt<.5?mix(.38, 1., smoothstep(.02, .62, q.y))*mix(1., .55, smoothstep(.55, .95, q.x)*smoothstep(1.1, .7, q.y)):pt<1.5?mix(.62, 1., smoothstep(-.38, .05, q.y)):pt<3.5&&pt>2.5?mix(.55, .95, q.x):1.;
      c *= oc;
    } else if(uShell>0.)discard;
    spec = .03;
    g = 9.;
    float px = max(fwidth(q.y)+fwidth(q.z), .004)*.6;
    if (pt>1.5&&pt<2.5) {
      float zz = q.z>5.?q.z-11.:q.z;
      float in_ = smoothstep(.80, .55, abs(q.y))*smoothstep(.86, .62, q.x)*step(.15, zz);
      c = mix(c, vec3(.42, .21, .18)*(.7+.35*q.x), in_*.75);
    }
    if (pt>4.5) {
      c = vec3(.62);
    }
    if (pt>.5&&pt<1.5&&q.x>.12) {
      float bk = sd>.5&&sd<1.5||sd>4.5&&sd<5.5?1.:0., be = max(bk, sd>5.5&&sd<6.5?1.:0.);
      c = mix(c, vec3(.86, .34, .32), .38*exp(-((az-.44)*(az-.44)+(q.y+.125)*(q.y+.125))/.0065)*(1.-be)*step(1.5, uFace.x));
      vec2 e = vec2((az-.225)/.112, (q.y-.058)/.118);
      float op = vI.w;
      if (op>.12&&uFace.x<1.5) {
        /* Sharp and sleepy eyes: almond shaped, with lifted corners */
        float sl = uFace.x>.5?1.:0., tl = mix(.30, .10, sl);
        vec2 p_ = vec2(az-.232, q.y-.060);
        p_ = mat2(cos(tl), -sin(tl), sin(tl), cos(tl))*p_;
        float W_ = .118, hu = mix(.066, .018, sl)*op, hl = mix(.060, .066, sl)*op;
        p_.y += .018*p_.x/W_;
        float R1 = (W_*W_+hu*hu)/(2.*hu), R2 = (W_*W_+hl*hl)/(2.*hl);
        float D_ = max(length(p_+vec2(0., R1-hu))-R1, length(p_-vec2(0., R2-hl))-R2);
        float lid = smoothstep(.030+px, .030-px, D_)*smoothstep(-.035, .02, p_.y+.02);
        c = mix(c, vec3(.018, .011, .009), max(smoothstep(.017+px, .017-px, D_), lid));
        vec2 ip = vec2(p_.x*cos(tl)+p_.y*sin(tl), q.y-.056);
        float rr = length(ip)/.095;
        vec3 ey = mix(ir*1.45, ir*.60, smoothstep(.25, 1., rr));
        ey = mix(ey, ir*.30, smoothstep(.0, .055, p_.y+.018*sl));
        float pw = mix(mix(.021, .034, sl), .056, uNight);
        ey = mix(ey, vec3(.004), smoothstep(pw+px, pw-px, length(vec2(ip.x, ip.y*pw/.070))));
        ey = mix(ey, vec3(1.7), smoothstep(.014+px, .014-px, length(vec2(q.z-(q.z>0.?.232:-.232)-.026, q.y-mix(.084, .058, sl)))));
        float em = smoothstep(px, -px, D_);
        c = mix(c, ey, em);
        spec = mix(spec, .7, em);
        g = mix(g, 70., em);
      } else if(op>.12) {
        float d = length(vec2(e.x, e.y/op));
        float k = px/.112;
        c = mix(c, vec3(.020, .012, .010), smoothstep(1.15+k, 1.15-k, d));
        vec3 ey = mix(ir*1.0, ir*.42, smoothstep(-.7, .8, e.y));
        ey = mix(ey, vec3(.006, .005, .006), smoothstep(1.+k, 1.-k, length((e-vec2(0., .06))/vec2(.84, .87))));
        float zs = (q.z-(q.z>0.?.225:-.225))/.112;
        ey = mix(ey, vec3(1.6), smoothstep(.20+k, .20-k, length(vec2(zs-.30, e.y-.38))));
        ey = mix(ey, vec3(.5), smoothstep(.12+k, .12-k, length(vec2(zs+.32, e.y+.38))));
        float em = smoothstep(1.+k, 1.-k, d);
        c = mix(c, ey, em);
        spec = mix(spec, .9, em);
        g = mix(g, 70., em);
      } else {
        float yy = .045+.075*(1.-e.x*e.x)-.035;
        float ln = smoothstep(.026+px, .026-px, abs(q.y-yy))*step(abs(e.x), 1.);
        c = mix(c, be>.5?vec3(.36, .31, .29):vec3(.045, .025, .018), ln);
      }
      c = mix(c, vec3(.46, .17, .15), smoothstep(1.+px*14., 1.-px*14., length(vec2(q.z/(.066+.35*(q.y+.085)), (q.y+.085)/.044))));
      vec2 m_ = vec2(az-.060, q.y+.150);
      float mo = smoothstep(.013+px, .013-px, abs(length(m_)-.060))*step(m_.y, .004);
      mo = max(mo, smoothstep(.012+px, .012-px, az)*step(-.150, q.y)*step(q.y, -.115));
      c = mix(c, bk>.5?vec3(.30, .24, .23):vec3(.16, .055, .045), mo*.9);
    }
    c += pow(1.-max(dot(N, V), 0.), 3.)*.012*(uAmbC+uSunC*.4);
    al *= vI.z;
  } else if(vI.x>7.5&&vI.x<8.5) {
    /* Turtle. Shell and head are painted from positions on the model; vU.w says which part */
    float pt = vU.w;
    vec3 q = vU.xyz;
    float n = fbm(q.xz*7.+q.y*5.+2.);
    if (pt<.5) {
      vec4 s = scutes(q.xz);
      float w = fwidth(s.x)+.002, groove = 1.-smoothstep(.006, .022+w, s.x), rings = .5+.5*sin(s.x*115.+n*5.);
      float close = 1.-smoothstep(.010, .035, w);
      c = mix(vec3(.052, .044, .016), vec3(.125, .098, .034), n);
      c = mix(c, vec3(.205, .165, .050), smoothstep(.035, .13, s.x)*(.35+.4*s.y));
      /* Worn yellow rays from the middle of each plate */
      c = mix(c, vec3(.36, .27, .070), smoothstep(.50, .95, vn(vec2(s.z*1.7+s.w*7., s.w*13.)+n*.8))*smoothstep(.02, .07, s.x)*smoothstep(.17, .08, s.x)*.42);
      c *= 1.-.14*rings*close*smoothstep(.015, .05, s.x);
      c = mix(c, vec3(.018, .014, .006), groove*.88);
      c = mix(c, vec3(.045, .085, .016), smoothstep(.56, .74, fbm(q.xz*5.+11.))*smoothstep(-.05, .25, q.y)*.45);
      N = bump(N, -groove*.0005+n*.0009);
      spec = .42;
      g = 34.;
    } else if(pt<1.5) {
      c = mix(vec3(.38, .29, .09), vec3(.05, .042, .02), smoothstep(.45, .6, n));
      spec = .2;
    } else if(pt<4.) {
      /* Skin: dark olive with thin yellow lines and small scales */
      vec2 k = pt<2.5?vec2(q.x*40., (atan(q.y, abs(q.z))+q.x*.6)*12.):vec2(q.x*27., q.y*19.+q.z*3.);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .6, max(fwidth(k.x), fwidth(k.y)));
      c = mix(vec3(.034, .040, .017), vec3(.080, .088, .034), n);
      c *= 1.+close*(.22*h1(s.zw+floor(q.z))-.34*smoothstep(.7, 1., e));
      N = bump(N, n*.0007);
      float line;
      if (pt<2.5) {
        float az = abs(q.z);
        float h = q.y-.02-.10*q.x;
        line = smoothstep(.40, .85, sin((q.y+.05*sin(q.x*9.))*84.+1.2))*smoothstep(.05, .09, az);
        line = max(line, smoothstep(.60, .95, sin(q.z*62.))*smoothstep(.10, .13, q.y)*.6);
        c = mix(c, vec3(.50, .40, .075), line*.72);
        /* The red mark behind the eye */
        float ear = length(vec2((q.x+.115)*.42, h+.004))/.030;
        c = mix(c, vec3(.52, .055, .018), smoothstep(1.1, .8, ear)*step(.07, az));
        /* Beak and nostrils */
        float jaw = abs(q.y+.052-.02*smoothstep(.2, .0, q.x));
        c *= 1.-.7*smoothstep(.0085, .003, jaw)*smoothstep(-.02, .06, q.x);
        c = mix(c, vec3(.004), smoothstep(.0105, .006, length(vec2(q.z-sign(q.z)*.022, q.y-.028)))*step(.29, q.x));
      } else {
        line = smoothstep(.80, .97, sin(q.y*31.4+n*2.5+q.z))*smoothstep(1.02, .85, q.x);
        c = mix(c, vec3(.44, .36, .07), line*.62);
      }
      spec = .38;
      g = 30.;
    } else if(pt<4.5) {
      c = mix(vec3(.020, .017, .012), vec3(.16, .13, .085), q.x*.5);
      spec = .5;
    } else if(pt<5.5) {
      float r = q.x;
      c = mix(vec3(.42, .40, .07), vec3(.10, .09, .02), smoothstep(.42, .62, r));
      c = mix(vec3(.003), c, smoothstep(.17, .22, r));
      c = mix(c, vec3(.004), smoothstep(.10, .05, abs(vU.y-.5)*(1.+r)-.0)*step(.17, r)*step(r, .55));
      spec = 1.3;
      g = 80.;
    } else {
      /* Neck: loose skin in folds */
      float fold = .5+.5*sin(q.x*46.+sin(q.y*12.)*1.5);
      c = mix(vec3(.034, .040, .017), vec3(.085, .092, .036), n)*(.65+.45*fold);
      c = mix(c, vec3(.48, .39, .075), smoothstep(.55, .9, sin(q.y*50.27+.6))*.65);
      N = bump(N, fold*.0009);
      spec = .3;
    }
    if (vP.y<-.004) {
      c *= exp(vP.y*vec3(3.2, 2.2, 3.6));
      al = exp(vP.y*2.6);
    }
  } else if(vI.x>8.5) {
    /* Kingfisher */
    float pt = vU.w, sheen = pow(1.-max(dot(N, V), 0.), 1.5);
    vec3 q = vU.xyz;
    vec3 azure = mix(vec3(.004, .33, .62), vec3(.004, .52, .60), sheen), deep = mix(vec3(.004, .075, .20), vec3(.004, .15, .22), sheen), rust = vec3(.60, .165, .022), cream = vec3(.82, .76, .64);
    spec = .16;
    g = 14.;
    if (pt<.5||pt>2.5&&pt<3.5) {
      bool hd = pt>1.;
      float az = abs(q.z);
      vec2 k = hd?vec2(-q.x*17., (hd&&q.y>.1?q.z:q.y)*15.):vec2(-q.x*12., atan(q.z, q.y)*4.5);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .6, max(fwidth(k.x), fwidth(k.y)));
      float soft = fbm(q.xy*vec2(9., 26.)+q.z*17.), j = (soft-.5)*.10;
      if (hd) {
        /* Blue cap with bright bars, rusty cheek, white flash behind it, blue moustache, white chin */
        vec3 cap = mix(deep, azure, .85*smoothstep(.55, .95, e)*close*.8+.35*(1.-close));
        c = cap;
        float line = .075+.10*smoothstep(.1, -.4, q.x)+j;
        float cheek = smoothstep(line+.03, line-.03, q.y);
        c = mix(c, rust, cheek);
        c = mix(c, cream, cheek*smoothstep(-.24, -.31, q.x+j)*smoothstep(.10, .15, az));
        c = mix(c, vec3(.010, .010, .012), smoothstep(.050, .034, abs(q.y-.030-.05*(q.x-.3)))*smoothstep(.20, .26, q.x)*smoothstep(.50, .42, q.x)*.9);
        float bar = q.y+.155+.10*(q.x+.1);
        c = mix(c, cap*1.1, smoothstep(.075, .05, abs(bar+j))*smoothstep(.36, .22, q.x)*step(.08, az));
        c = mix(c, cream, smoothstep(-.215, -.26, bar-.155+.02+j));
        c = mix(c, cap, smoothstep(-.40, -.46, q.x+j)*smoothstep(-.35, -.2, q.y));
      } else {
        c = mix(rust*(.85+.35*soft), deep, smoothstep(.14, .24, q.y+j-.12*q.x));
        c = mix(c, azure*1.25, smoothstep(.19, .11, az+j*.6)*smoothstep(.12, .24, q.y));
        c = mix(c, cream, smoothstep(.58, .74, q.x+j)*smoothstep(.02, .16, q.y+j)*smoothstep(.50, .40, q.y));
      }
      c *= 1.-close*.10*smoothstep(.75, 1., e);
      /* Down: fine hairs that lie back */
      float hair = vn(vec2(q.x*16., (hd?q.y:atan(q.z, q.y))*(hd?95.:48.)+q.z*9.));
      c *= .74+.24*soft+.30*hair;
      N = bump(N, soft*.0012);
    } else if(pt<1.5) {
      c = mix(vec3(.006, .004, .003), vec3(.05, .03, .02), smoothstep(.45, .6, q.x));
      spec = 1.6;
      g = 90.;
    } else if(pt<2.5||pt>7.5) {
      /* Wing: rows of small dotted coverts, then long flight feathers. u runs to the tip, v from front to back */
      bool open_ = pt<2.5;
      float u = q.x, v = q.y;
      vec2 k = open_?vec2(v*15., u*20.):vec2(u*17., v*9.);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .6, max(fwidth(k.x), fwidth(k.y)));
      float quill = open_?smoothstep(.40, .46, v+.12*u):smoothstep(.44, .52, u+(v-.5)*(v-.5)*.5);
      vec3 cover = mix(deep*1.25, azure, smoothstep(.36, .20, length(s.xy-vec2(.95, 0.)))*close);
      cover *= 1.-close*.25*smoothstep(.8, 1., e);
      float f = open_?u*17.-v*6.+6.:v*9.+u*1.5, vane = fract(f), shaft = smoothstep(.10, .03, abs(vane-.35));
      vec3 long_ = mix(vec3(.004, .060, .10), vec3(.008, .20, .27), smoothstep(.0, .9, vane))*(.8+.4*h1(vec2(floor(f), 3.)));
      long_ = mix(long_, vec3(.012, .012, .014), open_?smoothstep(.55, 1., u)*.7:smoothstep(.6, 1., u)*.75);
      long_ = mix(long_, vec3(.05, .05, .055), shaft*.5);
      if (open_&&N.y*sign(uCP.y-vP.y)<-.2)long_ = mix(long_, rust, .6*smoothstep(.55, .2, v));
      c = mix(cover, long_, quill);
      if (open_) {
        /* Feather tips stand apart */
        float tip = .985-.075*pow(abs(vane-.5)*2., 2.)-(u>.55?.10*smoothstep(.30, .5, abs(vane-.5))*(u-.55)*4.:0.);
        if (v>tip&&v>.6)discard;
      }
      N = bump(N, smoothstep(.0, .3, vane)*smoothstep(1., .7, vane)*(open_?.0003:.0007)*quill);
      spec = .22;
    } else if(pt<4.5) {
      /* Bill: black, with a seam between the halves */
      c = mix(vec3(.012, .011, .012), vec3(.045, .040, .038), smoothstep(.02, .12, abs(q.z)));
      c *= 1.-.75*smoothstep(.012, .004, abs(q.y+.062+.03*(q.x-.5)/1.22));
      spec = .55;
      g = 40.;
    } else if(pt<5.5) {
      c = mix(vec3(.30, .34, .36), vec3(.62, .66, .66), smoothstep(.05, -.08, q.y));
      c = mix(c, vec3(.06, .09, .08), smoothstep(.03, .09, q.y));
      c = mix(c, vec3(.004), smoothstep(.03, .02, length(q.xy-vec2(.38, .02))));
      spec = 1.1;
      g = 30.;
    } else if(pt<6.5) {
      float f = q.y*7., vane = fract(f);
      c = mix(deep, azure, .25+.35*vane)*(.8+.4*h1(vec2(floor(f), 9.)));
      c = mix(c, vec3(.01, .02, .04), smoothstep(.75, 1., q.x)*.6);
    } else {
      c = vec3(.58, .080, .022)*(.75+.35*step(.45, fract(q.x*7.)));
      spec = .3;
    }
  } else {
    /* Dragonfly wing: clear, with veins */
    float e = vU.x, a = vU.y;
    float ln = max(smoothstep(.16, .04, abs(fract(e*15.+a*2.)-.5)), smoothstep(.14, .04, abs(fract(a*4.)-.5)));
    c = mix(vec3(.86, .93, .92), vec3(.20, .17, .14), ln*.55);
    al = mix(.50, .78, ln);
    if (e>.84&&e<.93&&a<.3) {
      c = vec3(.25, .02, .01);
      al = .9;
    }
    al *= vU.z;
    c = mix(c, vec3(.30, .10, .02), smoothstep(.22, .05, e)*.8);
    spec = .8;
    g = 18.;
  }
  float dap = mix(mix(.55, 1.3, smoothstep(.34, .62, fbm(vP.xz*1.5+vec2(uT*.02, 3.)))), .62, uWet);
  if (vI.x>9.5&&vI.x<10.5)dap = mix(mix(.10, 1.75, goboC(vP)), .62, uWet);
  float nl = clamp(dot(N, L)*.8+.2, 0., 1.);
  vec3 amb = mix(vec3(.22, .26, .2), vec3(.34, .38, .4), uWet)*uAmbC;
  c = c*(amb+nl*dap*mix(vec3(1.15, 1.05, .85)*uSunC, vec3(.75, .82, .84)*uAmbC, uWet)+lamps(vP, N));
  if (vI.x>.5&&vI.x<1.5)c += vec3(.10, .03, .045)*dap*uAmbC;
  vec3 Hh = normalize(L+V);
  c += pow(max(dot(N, Hh), 0.), g)*spec*dap*mix(vec3(1., .97, .88)*uSunC, vec3(.6, .68, .72)*uAmbC, uWet);
  float fr = pow(1.-max(dot(N, V), 0.), 4.)*(vI.x>9.5?.12:1.);
  c += fr*mix(vec3(.12, .15, .12), vec3(.22, .26, .28), uWet)*uAmbC;
  if (uUnder>.5) {
    c = fogU(vI.x<.5?c*.55+vec3(.02, .06, .008)*uSunC:c, vP);
    al = 1.;
  }
  c = sqrt(clamp(c, 0., 1.));
  if (uShadow == 0)c = mist(c, vP);
  o = vec4(c, al);
}
`,
);

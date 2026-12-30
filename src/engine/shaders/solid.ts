/** Ground, bridge, rocks, trunks, lanterns and snow. */
import { prog } from '@/engine/gpu';
import { CAM, LIT, MIST, NOISE, PET, PLACED, UWG } from '@/engine/shaders/chunks';

export const solidProgram = prog(
  `
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
uniform int uMode;
out vec3 vP, vN;
out vec4 vU;
` +
    CAM +
    PLACED +
    `
uniform mat4 uSMm;
void main() {
  vP = turned(aP)+uAt;
  vN = turned(aN);
  vU = aU;
  vec3 p = vP;
  if (uMode == 1) {
    gl_Position = uSMm*vec4(p, 1);
    return;
  }
  if (uMode == 2)p.y = -p.y;
  gl_Position = proj(p);
}
`,
  `
in vec3 vP, vN;
in vec4 vU;
out vec4 o;
uniform int uMode;
uniform float uNight;
uniform sampler2D uInk;
uniform vec4 uCat;
` +
    NOISE +
    LIT +
    UWG +
    MIST +
    PET +
    `
vec3 mossC(vec3 p) {
  float a = fbm(p.xz*70.+p.y*55.), b = vn(p.xz*16.+p.y*13.);
  return mix(vec3(.030, .062, .008), vec3(.125, .200, .024), a*.75+b*.35);
}
vec3 vor(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = 9., b = 9.;
  vec2 id = i;
  for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
    vec2 g = vec2(x, y), h = h2(i+g);
    float d = length(g+.15+.7*h-f);
    if (d<a) {
      b = a;
      a = d;
      id = i+g;
    } else if(d<b)b = d;
  }
  return vec3(a, b-a, h1(id+3.3));
}
float bump(vec2 p) {
  return fbm(p);
}
void main() {
  if (uMode == 1) {
    o = vec4(1);
    return;
  }
  if (uUnder<.5?vP.y<0.:vP.y>.02)discard;
  vec3 V = normalize(uCP-vP), N = normalize(vN);
  vec3 alb, emi = vec3(0), glo = vec3(0);
  float gl = .0, ao = 1., hard = 0.;
  float m = vU.z;
  if (m<.5) {
    /* Earth and gravel path */
    float n = fbm(vP.xz*9.);
    alb = mix(vec3(.020, .026, .012), vec3(.060, .050, .026), n);
    alb = mix(alb, mossC(vP), smoothstep(.60-.25*uMoss, .72-.22*uMoss, fbm(vP.xz*3.1+8.))*uMoss*.85);
    float wild = vU.y<.6?1.:0., blur = 0.;
    if (uFree>.5) {
      /* A moss lawn: wide patches, cushions as wide as a hand, tufts, and a grain. What is too fine to see fades out */
      vec2 q = vP.xz, r = mat2(.8, .6, -.6, .8)*q;
      float px = fwidth(q.x)+fwidth(q.y), wide = fbm(q*.45+3.), patchy = vn(q*2.3+wide*3.);
      vec2 c = vec2(vn(q*9.+patchy*2.), vn(q*9.5+31.))-.5, f = (vec2(vn(r*34.), vn(r*36.+17.))-.5)*(1.-smoothstep(.6, 1.7, px*34.));
      float grain = (fbm(q*70.+vP.y*55.)-.5)*(1.-smoothstep(.6, 1.7, px*70.));
      vec3 lawn = mix(vec3(.020, .046, .011), vec3(.072, .125, .024), clamp(.5+(c.x+c.y)*.45+(f.x+f.y)*.42+grain*.9+(wide-.5)*.7, 0., 1.));
      lawn = mix(lawn, lawn*vec3(1.20, 1.05, .9), smoothstep(.45, .75, patchy*.6+wide*.4));
      lawn *= .55+.45*smoothstep(.0, .09, vP.y);
      /* Bare earth shows where the bank falls to the water, and here and there */
      alb = mix(alb, lawn, smoothstep(.0, .03, vP.y+.05*(n-.55))*(1.-.7*smoothstep(.70, .82, fbm(q*1.1+20.)+.12*(1.-uMoss))));
      N = normalize(N+vec3(c.x, 0., c.y)*.45+vec3(f.x, 0., f.y)*.9);
      wild = 1.-smoothstep(.42, .82, vU.y+.25*(patchy-.5));
      blur = smoothstep(.3, 1.1, px*26.);
    }
    if (wild>.0) {
      float litter = mix(fbm(vP.xz*26.+vP.y*31.), .5, blur);
      alb = mix(alb, mix(vec3(.012, .022, .008), vec3(.035, .060, .018), smoothstep(.35, .65, litter)), wild);
    }
    float pa = smoothstep(.35, .65, vU.x+(n-.5)*.5);
    if (pa>.01) {
      vec3 v1 = vor(vP.xz*38.), v2 = vor(vP.xz*71.+5.);
      float st = mix(.10, .44, v1.z*v1.z)*smoothstep(.02, .22, v1.y);
      st = max(st, mix(.08, .30, v2.z)*smoothstep(.03, .25, v2.y)*.8);
      vec3 gc = vec3(st)*mix(vec3(.92, .98, 1.08), vec3(1.12, 1., .86), v2.z);
      vec2 q = vP.xz*38.;
      N = normalize(N+vec3(v1.x-.4, 0., v2.x-.4)*.9);
      vec3 lv = vor(vP.xz*6.5);
      float lf = (1.-smoothstep(.09, .13, lv.x))*step(.62, lv.z);
      gc = mix(gc, vec3(.30, .19, .07)*(.6+lv.z*.7), lf);
      alb = mix(alb, gc, pa);
      hard = pa;
    }
    ao = vU.y;
    gl = .05;
    if (uSak>.01) {
      vec3 pc;
      float dn = smoothstep(.36, .66, fbm(vP.xz*1.25+4.))*.85+.12;
      float pm = petals(vP.xz*30., dn*uSak*1.15, pc);
      vec3 pc2;
      float p2 = petals(vP.xz*43.+7., dn*uSak*.8, pc2);
      alb = mix(alb, pc2*.80, p2);
      alb = mix(alb, pc*.86, pm);
      N = normalize(mix(N, vec3(0, 1, 0), max(pm, p2)));
      ao = mix(ao, 1., max(pm, p2)*.6);
    }
  } else if(m<1.5) {
    /* Wood */
    vec2 q = vec2(vU.x*4.+vU.w*31., vU.y);
    float gf = 1.-smoothstep(.15, .6, fwidth(q.x)*34.);
    float gr = mix(.47, fbm(vec2(q.x*34., q.y*3.2+vU.w*9.)), gf), wv = fbm(q*vec2(3., 2.)+vU.w*17.);
    float ring = .5+.5*sin((q.x*20.+wv*9.));
    vec3 bare = mix(vec3(.15, .095, .062), vec3(.27, .185, .125), gr*.7+ring*.3);
    vec3 pale = mix(vec3(.46, .40, .35), vec3(.62, .56, .50), gr);
    float wear = fbm(vec2(vP.x*9., vP.z*5.)+vU.w*5.)*.62+gr*.38;
    alb = mix(bare, pale, smoothstep(.33, .55, wear));
    alb *= .80+.35*vU.w;
    float cr = fbm(vec2(q.x*26., q.y*1.3+3.));
    alb *= 1.-.45*smoothstep(.60, .74, cr)*gf;
    {
      vec2 nq = vec2(fract(vU.x/1.6*11.)-.5, min(abs(vU.y-.045), abs(vU.y-.505)));
      float nd = length(vec2((abs(nq.x)-.25)*.145, nq.y));
      alb *= 1.-.75*(1.-smoothstep(.004, .007, nd));
    }
    N = normalize(N+vec3(gr-.5, 0., 0.)*.35);
    if (uSak>.01&&N.y>.7) {
      vec3 pc;
      float pm = petals(vP.xz*27.+3., (.06+.42*smoothstep(.42, .68, fbm(vP.xz*2.6+2.)))*uSak, pc);
      alb = mix(alb, pc*.88, pm);
    }
    if (uMoss>.01&&abs(vU.w-.3)>.002) {
      float en = min(vU.y, .55-vU.y);
      float me = fbm(vP.xz*vec2(7., 5.)+3.)*.80+.20*smoothstep(.09, .0, en)+.10*smoothstep(.9, .4, vP.x);
      float mo = smoothstep(.70-.20*uMoss, .80-.16*uMoss, me)*step(.7, N.y);
      alb = mix(alb, mossC(vP), mo*.88);
    }
    hard = step(.8, N.y);
    if (N.y<.5) {
      alb *= .30;
      ao = .6;
      alb = mix(alb, vec3(.030, .055, .010), smoothstep(.10, .015, vP.y+.03*fbm(vP.xx*20.))*uMoss*.9);
    }
    gl = .10;
  } else if(m<2.5) {
    /* Rock */
    float n = fbm(vP.xz*8.+vP.y*6.+vU.w*20.), n2 = fbm(vP.xz*32.+vP.yy*27.);
    alb = mix(vec3(.20, .16, .125), vec3(.48, .42, .35), n*.75+n2*.35-.05);
    float li = smoothstep(.62, .68, fbm(vP.xz*17.+vP.y*15.+vU.w*9.));
    alb = mix(alb, vec3(.42, .46, .36), li*.55*uMoss);
    float mk = uMoss*(abs(vU.w-.55)<.06?.42:1.), mo = smoothstep(.62-.34*mk, .74-.26*mk, fbm(vP.xz*6.+vP.y*5.+vU.w*7.)*.72+.30*clamp(N.y, -.3, 1.)+.10*smoothstep(.12, .0, vP.y))*step(.01, uMoss);
    alb = mix(alb, mossC(vP), mo*.94);
    /* Big rocks of the plot stand close to the camera, where a rough grain shows as a grid in low sun */
    N = normalize(N+(vec3(n2, fbm(vP.zy*30.), fbm(vP.xy*33.))-.5)*(.75-.5*uFree));
    N = normalize(mix(N, normalize(vN), mo*.5));
    ao = .45+.55*clamp(N.y+.4, 0., 1.);
    gl = .06*(1.-mo);
  } else if(m>2.88&&m<2.95) {
    alb = SNOW;
  } else if(m>2.955&&m<2.985) {
    /* Painted things: vU.w says with what */
    float k = vU.w, n = fbm(vP.xy*vec2(26., 8.)+vP.z*21.), n2 = fbm(vP.xy*vec2(9., 60.)+vP.zz*50.);
    gl = .12;
    if (k<.5) {
      /* Vermilion, faded in patches */
      alb = mix(vec3(.62, .085, .022), vec3(.42, .045, .018), smoothstep(.35, .7, n));
      alb = mix(alb, vec3(.70, .22, .10), smoothstep(.62, .78, fbm(vP.xy*31.+vP.z*17.))*.35);
      gl = .30;
    } else if(k<1.5) {
      alb = mix(vec3(.018, .016, .017), vec3(.060, .050, .046), n);
      gl = .30;
    } else if(k<2.5) {
      /* Woven straw: ribs from the middle, rings around it */
      float rib = abs(fract(vU.y*44.)-.5)*2., ring = abs(fract(vU.x*11.)-.5)*2.;
      alb = mix(vec3(.30, .19, .07), vec3(.66, .50, .24), .35*rib+.35*ring+.4*n2);
    } else if(k<3.5)alb = mix(vec3(.24, .16, .06), vec3(.72, .58, .32), abs(fract(vP.x*62.+vU.y)-.5)*2.*(.7+.5*n2));
    else if(k<4.5)alb = vec3(.86, .84, .79);
    else if(k<5.5)alb = vec3(.82, .25, .025)*(.75+.35*smoothstep(.1, .4, abs(fract(vU.x*9.)-.5)));
    else if(k<6.5) {
      alb = vec3(.016)+.03*n;
      gl = .25;
    } else if(k<7.5)alb = mix(vec3(.30, .018, .020), vec3(.60, .055, .045), abs(fract(vP.y*70.+vU.x)-.5)*2.)*(.8+.3*n2);
    else if(k<8.5) {
      alb = vec3(.70, .45, .10);
      gl = .5;
    } else if(k<9.5)alb = mix(vec3(.055, .034, .022), vec3(.17, .11, .07), n2);
    else {
      /* Dark foliage: what is seen between the leaves of a bush */
      vec3 g = abs(N);
      vec3 lf = vor((g.y>max(g.x, g.z)?vP.xz:g.x>g.z?vP.zy:vP.xy)*28.);
      alb = mix(vec3(.020, .054, .016), vec3(.076, .158, .040), lf.z*.7+.3*n2)*mix(1., .4, smoothstep(.1, .5, lf.x));
      alb = mix(alb, vec3(.085, .030, .007)*(.5+lf.z), uFall*.75*smoothstep(.43, .60, fbm(vP.xz*1.5+9.)));
      N = normalize(N+vec3(lf.z-.5, lf.x-.4, fract(lf.z*7.)-.5)*.7);
      ao = .8+.5*vU.x;
      gl = .02;
    }
    /* Wet and green where the water reaches */
    if (k<1.5)alb = mix(alb, vec3(.030, .050, .016), smoothstep(.075, .0, vP.y+.03*(n-.5))*.75);
  } else if(m>2.55&&m<2.85) {
    /* Mushroom */
    float cap = step(.5, vU.x);
    alb = mix(vec3(.62, .56, .46), mix(vec3(.62, .30, .12), vec3(.80, .56, .30), vU.y), cap);
    alb = mix(alb, vec3(.85, .80, .70), cap*smoothstep(.62, .68, fbm(vP.xz*160.)));
    glo = mix(vec3(.02, .16, .13), vec3(.08, .95, .72), cap*(.35+.65*vU.y))*uNight*(.62+.18*sin(uT*.9+vU.w*30.));
    gl = .25;
  } else if(m>3.05&&m<3.15) {
    /* Bamboo */
    float nd = smoothstep(.030, .012, abs(fract(vU.x*vU.w+.5)-.5)), n = fbm(vec2(vU.y*14., vU.x*5.)+vP.x*3.);
    alb = mix(vec3(.30, .26, .085), vec3(.50, .42, .17), n);
    alb = mix(alb, vec3(.20, .24, .06), smoothstep(.5, .7, fbm(vP.xz*8.+vP.y*5.))*.6);
    alb *= 1.-.5*nd;
    alb = mix(alb, vec3(.05, .035, .015), step(1.5, vU.y));
    gl = .35;
  } else if(m>3.75&&m<3.85) {
    /* The waterfall. vU.w = 1 is the foam at its foot */
    if (vU.w>.5) {
      float r = length(vU.xy), a = atan(vU.y, vU.x);
      float f = vn(vec2(a*3.5+r*3., r*7.-uT*2.6))*.55+vn(vU.xy*11.+vec2(uT*.7, -uT*.5))*.45;
      if (f<.30+.55*r)discard;
      alb = mix(vec3(.55, .66, .67), vec3(.97), smoothstep(.0, .22, f-.30-.55*r));
    } else {
      float steep = 1.-smoothstep(.25, .85, normalize(vN).y), side = abs(vU.y-.5)*2.;
      float s1 = vn(vec2(vU.y*11.+vn(vec2(vU.x*6., 2.))*1.5, vU.x*7.-uT*5.2)), s2 = vn(vec2(vU.y*31., vU.x*13.-uT*8.5));
      float f = s1*.6+s2*.4;
      if (f+.62*(1.-side)<.50+.10*steep)discard;
      alb = mix(vec3(.030, .050, .046), mix(vec3(.13, .18, .18), vec3(.50, .60, .60), steep), smoothstep(.25, .75, f));
      alb = mix(alb, vec3(.98, 1., 1.), smoothstep(mix(.60, .40, steep), .80, f)*mix(.45, 1., steep));
      alb *= mix(.42, 1., steep);
      N = normalize(N+vec3(s2-.5, 0., s1-.5)*.8);
    }
    ao = 1.05;
    gl = .55;
  } else if(m>3.5&&m<3.9) {
    float n = vn(vec2(vU.y*22., vU.x*5.-uT*9.));
    alb = mix(vec3(.30, .38, .40), vec3(.95, 1., 1.), n);
    ao = 1.2;
    gl = .0;
  } else if(m>3.15&&m<3.5) {
    /* Red paper umbrella */
    float rr = vU.x, rib = abs(fract(vU.y*28.)-.5);
    alb = vec3(.60, .030, .022)*(.86+.28*fbm(vP.xz*26.));
    alb = mix(alb, vec3(.86, .80, .70), smoothstep(.60, .612, rr)*(1.-smoothstep(.70, .712, rr)));
    alb *= 1.-.55*smoothstep(.40, .49, rib)*smoothstep(.06, .2, rr);
    alb = mix(alb, vec3(.05, .03, .02), 1.-smoothstep(.055, .07, rr));
    alb *= 1.-.4*smoothstep(.975, .99, rr);
    gl = .18;
  } else if(m<3.5) {
    float n = fbm(vP.xy*40.);
    alb = mix(vec3(.11, .07, .04), vec3(.24, .19, .09), n);
    if (vU.w>.5) {
      /* Sakura bark with moss and lichen */
      float bk = fbm(vec2(vU.y*9., vU.x*46.));
      alb = mix(vec3(.055, .034, .026), vec3(.19, .135, .105), bk);
      alb *= .75+.5*smoothstep(.45, .55, fbm(vec2(vU.y*5., vU.x*80.)));
      N = normalize(N+vec3(bk-.5, (bk-.5)*1.4, 0.)*.8);
      float lc = smoothstep(.60, .66, fbm(vP.xy*15.+vP.z*9.));
      alb = mix(alb, vec3(.40, .45, .36), lc*.6*uMoss);
      float mo = smoothstep(.66-.28*uMoss, .76-.22*uMoss, fbm(vP.xy*7.+vP.z*6.)*.75+.34*smoothstep(.75, .0, vP.y))*step(.01, uMoss);
      alb = mix(alb, mossC(vP), mo*.92);
    }
  } else if(m<4.5) {
    float n = fbm(vP.xy*vec2(3., 2.5)), n2 = fbm(vP.xy*14.);
    vec2 bq = vP.xy*vec2(1.7, 1.7);
    vec2 bi = floor(bq), bf = fract(bq)-.5;
    vec2 bh = h2(bi+3.);
    float bo = smoothstep(.42, .30, length(bf-(bh-.5)*.22)/(.45+.42*bh.x))*step(.35, bh.y);
    alb = mix(vec3(.010, .020, .009), vec3(.060, .105, .030), smoothstep(.35, .70, n*.55+n2*.45));
    alb += bo*vec3(.075, .10, .028)*smoothstep(.2, 1.6, vP.y);
    alb = mix(alb, alb*vec3(4.2, 1.35, .8), uFall*smoothstep(.4, .6, fbm(vP.xy*.9+4.)));
    alb = mix(alb, vec3(.30, .36, .42)*(.6+.6*n2), uSnow*.75);
    alb = mix(alb, vec3(.52, .27, .34)*(.55+.7*n2)+bo*.10, uSakT*smoothstep(.5, 1.5, vP.y+n*.8)*.8);
    ao = 1.25;
  } else if(m>5.2) {
    vec2 cl = vec2(mod(vU.w+.01, 3.), 0.);
    cl = floor(vec2(cl.x, (vU.w+.01)/3.));
    vec3 ik = texture(uInk, (cl+vec2(1.-vU.x, 1.-vU.y))/vec2(3., 2.)).rgb;
    ik *= ik;
    alb = ik*.75;
    emi = ik*vec3(2.3, 1.45, .72)*(1.2-.75*length(vU.xy-vec2(.5, .35)));
  } else {
    vec2 g = abs(fract(vU.xy*vec2(2., 3.))-.5);
    vec2 ed = min(vU.xy, 1.-vU.xy);
    float fr = max(smoothstep(.455, .47, max(g.x, g.y)), 1.-smoothstep(.05, .07, min(ed.x, ed.y)));
    alb = mix(mix(vec3(.70, .60, .42), vec3(.78, .55, .55), uSakT), mix(vec3(.045, .026, .014), vec3(.34, .025, .018), uSakT), fr);
    emi = (1.-fr)*mix(vec3(2.1, .98, .27), vec3(2.1, .80, .52), uSakT)*(1.25-1.1*length(vU.xy-vec2(.5, .38)));
  }
  if (uSnow>.5&&m<3.5) {
    vec3 G = normalize(vN);
    float th = m<.5?mix(.36, .52, smoothstep(.3, .6, vU.x)):m<1.5?(abs(vU.w-.3)<.002?.42:.60):m<2.5?.50:m<2.85?.75:m<3.05?.42:m<3.15?.72:.56;
    float sn = m>2.955&&m<2.985&&vU.w>9.5?snowK(vP, G.y*.8, th):m>2.955&&m<2.985&&vU.w>1.5?step(vU.w, 2.5)*smoothstep(.55, .35, vU.x+.5*vn(vP.xz*30.)):m>2.88&&m<2.95?1.:snowK(vP, G.y*(m<.5?1.05:1.)-(m>.5&&m<1.5?.10*vn(vP.xz*2.1):0.), th);
    alb = mix(alb, SNOW*(.93+.07*vn(vP.xz*60.)), sn);
    N = normalize(mix(N, G+(vec3(vn(vP.xz*17.), .5, vn(vP.zx*17.+4.))-.5)*.25, sn));
    ao = mix(ao, min(1., ao+.35), sn);
    gl = mix(gl, .05, sn);
    hard *= 1.-sn;
  }
  /* Lantern paper and distant trees have light of their own; falling water does not */
  float csh = 0., lit = m>3.5&&(m<3.75||m>3.85)?0.:1.;
  if (uCat.w>.01&&m>.5&&m<1.5&&vP.y<.24&&vP.y>.1) {
    vec2 cd = vP.xz-uCat.xz;
    float cc = cos(uCat.y), cs_ = sin(uCat.y);
    vec2 cl = vec2(cd.x*cc+cd.y*cs_, -cd.x*cs_+cd.y*cc)-vec2(-.01, 0.);
    ao *= 1.-.80*uCat.w*smoothstep(1.45, .75, length((cl-vec2(.0, 0.))/vec2(.215, .095)));
    vec2 sh_ = LD.xz/LD.y*.075;
    cd += sh_;
    cl = vec2(cd.x*cc+cd.y*cs_, -cd.x*cs_+cd.y*cc);
    csh = uCat.w*smoothstep(1.15, .80, length(cl/vec2(.205, .090)));
  }
  float nl = max(dot(N, LD), 0.)*(1.-csh);
  float sun = gobo(vP)*(uMode == 2?.7:shad(vP+N*.004, .0014))*(1.-uWet)*lit;
  float wet = uWet*(m>3.5?0.:1.);
  alb *= 1.-.45*wet*step(.3, N.y+.3);
  vec3 amb = mix(vec3(.33, .38, .36), vec3(.66, .74, .78), uWet)*(.6+.4*N.y)*ao*uAmbC;
  vec3 c = alb*(amb+sun*nl*vec3(3.2, 2.95, 2.5)*uSunC+lit*lamps(vP, N)*2.)+emi*uLampK+glo;
  vec3 H = normalize(LD+V);
  c += pow(max(dot(N, H), 0.), 30.)*sun*gl*uSunC;
  float fr = .04+.96*pow(1.-max(dot(normalize(mix(N, vec3(0, 1, 0), .6)), V), 0.), 4.);
  c += wet*fr*vec3(.75, .85, .9)*uAmbC*max(N.y, 0.)*ao*(.7+.5*fbm(vP.xz*6.))*(m<.5?hard*.7:1.);
  if (uWet>.01&&hard>.4&&uMode == 0) {
    float sp = 0.;
    for (int i = 0; i<3; i++) {
      vec2 gq = vP.xz*(10.+float(i)*2.3)+float(i)*13.7;
      vec2 id = floor(gq);
      float t = uT*1.7+h1(id+float(i))*9.;
      vec2 h = h2(id+floor(t)*1.7);
      float ft = fract(t);
      float d = length(fract(gq)-.25-.5*h);
      float r = ft*.24;
      sp += smoothstep(.035, .0, abs(d-r))*(1.-ft)*(1.-ft)*step(.3, h.x);
    }
    c += sp*.30*uWet*uAmbC;
  }
  if (uUnder>.5) {
    c = fogU(c*.8, vP);
    o = vec4(sqrt(clamp(c, 0., 1.)), 1);
    return;
  }
  c = tone(c);
  if (uMode == 0)c = mist(c, vP);
  o = vec4(c, 1);
}
`,
);

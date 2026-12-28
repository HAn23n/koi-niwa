/**
 * Plumage, fur and paper of the garden's visitors: material 11 of the actor shader. Patterns are painted from positions
 * on the model. vU.w is the part, vI.y the variant and vI.z the length of the fur in metres.
 */
export const VISITORS = `
/* Overlapping waves, a pattern of Japanese paper: distance to the nearest line */
float seigaiha(vec2 p) {
  float row = ceil((p.y-1.)*2.), d = 1.;
  for (int i = 0; i<3; i++) {
    float shift = mod(row, 2.);
    d = length(vec2(mod(p.x+shift+1., 2.)-1., p.y-row*.5));
    if (d<1.)break;
    row += 1.;
  }
  return abs(fract(d*3.)-.5)*2.;
}
void paintVisitor(inout vec3 c, inout vec3 N, inout float spec, inout float g, inout float al) {
  float pt = vU.w, sd = vI.y;
  vec3 q = vU.xyz;
  float az = abs(q.z), n = fbm(q.xy*5.+q.z*3.7+pt);
  float hair = vn(q.xz*vec2(47., 84.)+q.y*41.)*.55+vn(q.zy*vec2(82., 48.)-q.x*37.+7.)*.45;
  float j = (n-.5)*.10;
  spec = .05;
  g = 12.;
  if (pt>89.) {
    /* Soft shadow under somebody on the bridge */
    c = vec3(0);
    spec = 0.;
    al = .55*smoothstep(1., .1, length(q.xz));
    return;
  }
  if (pt<4.5) {
    /* Spot-billed duck: dark feathers with pale edges, a light face with two stripes, a yellow tip on the bill */
    vec3 dark = vec3(.075, .046, .030), edge = vec3(.40, .285, .185), face = vec3(.56, .45, .32);
    if (pt<1.5) {
      vec2 k = vec2(-q.x*8.5, atan(q.z, q.y-.05)*4.2);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .7, max(fwidth(k.x), fwidth(k.y)));
      c = mix(dark, edge, mix(.35, smoothstep(.62, .95, e), close));
      c = mix(c, face*.8, smoothstep(.45, .8, q.x)*.45+smoothstep(.10, -.05, q.y)*.3);
      c = mix(c, dark*.6, smoothstep(-.72, -.95, q.x+j));
      c *= .80+.35*hair;
      N = bump(N, smoothstep(1., .5, e)*close*.0008);
    } else if(pt<2.5) {
      c = mix(face, dark, smoothstep(.10, .16, q.y+j*.5-.10*smoothstep(.0, .3, q.x)));
      c = mix(c, dark*.8, smoothstep(.045, .025, abs(q.y-.050+.05*q.x)));
      c = mix(c, dark, .75*smoothstep(.034, .016, abs(q.y+.070-.10*q.x))*smoothstep(-.12, .02, q.x));
      c = mix(c, mix(dark, edge, .45+.35*hair), smoothstep(-.20, -.42, q.y+j));
      c *= .82+.32*hair;
    } else if(pt<3.5) {
      /* Folded wing: u runs to the tip, v from the lower edge up */
      float u = q.x, v = q.y;
      vec2 k = vec2(u*11., v*5.);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .7, max(fwidth(k.x), fwidth(k.y)));
      c = mix(dark*1.15, edge, mix(.3, smoothstep(.70, .97, e), close));
      float f = v*7.+u*1.6, vane = fract(f), quill = smoothstep(.55, .66, u);
      vec3 long_ = mix(dark*.7, dark*1.7, smoothstep(.0, .9, vane));
      long_ = mix(long_, edge*1.1, smoothstep(.86, .96, vane)*.7);
      c = mix(c, long_, quill);
      /* The blue mirror between two white bars */
      float bar = u+.10*v, low = smoothstep(.62, .50, v)*smoothstep(.04, .12, v);
      c = mix(c, mix(vec3(.02, .06, .30), vec3(.03, .20, .46), vane), low*smoothstep(.50, .52, bar)*smoothstep(.70, .68, bar));
      c = mix(c, vec3(.78, .74, .68), low*max(smoothstep(.022, .012, abs(bar-.505)), smoothstep(.022, .012, abs(bar-.700))));
      N = bump(N, smoothstep(.0, .3, vane)*quill*.0006);
      spec = .12;
    } else {
      c = mix(vec3(.020, .018, .018), vec3(.85, .50, .035), smoothstep(.47, .50, q.x));
      c = mix(c, vec3(.01), smoothstep(.012, .006, length(vec2(q.x-.28, q.y-.035))));
      spec = .45;
      g = 34.;
    }
  } else if(pt<5.5) {
    /* Duckling: yellow down, brown cap, eye stripe and back */
    vec3 yellow = vec3(.80, .545, .135), brown = vec3(.125, .072, .032);
    float back = smoothstep(.30, .42, q.y+j-.08*q.x)*smoothstep(.36, .20, q.x);
    back *= 1.-smoothstep(.13, .07, length(vec2(q.x+.02, az-.27)))-smoothstep(.12, .06, length(vec2(q.x+.42, az-.22)));
    float cap = smoothstep(.735, .79, q.y+j-.35*az)*step(.1, q.x);
    float stripe = smoothstep(.040, .018, abs(q.y-.655))*step(.18, q.x)*smoothstep(.06, .12, az);
    c = mix(yellow, brown, clamp(max(max(back, cap), stripe), 0., 1.));
  } else if(pt<13.5) {
    /* Hare: ticked brown and grey with a pale belly, or white in winter */
    vec3 white = vec3(.74, .70, .64), fur = mix(vec3(.400, .275, .165), vec3(.200, .130, .078), smoothstep(.3, .7, n));
    fur = mix(fur, vec3(.095, .065, .045), smoothstep(.58, .80, hair)*.55);
    if (sd>.5)fur = mix(vec3(.84, .82, .78), vec3(.66, .64, .62), smoothstep(.45, .7, n)*.6);
    c = fur;
    if (pt<10.5)c = mix(c, white, smoothstep(.22, .04, q.y+j)*.9);
    else if(pt<11.5) {
      c = mix(c, white, smoothstep(-.08, -.17, q.y+j*.4)*.8);
      c = mix(c, white, smoothstep(.115, .070, length(vec2(q.x-.130, q.y-.055)))*step(.1, az)*.30);
      c = mix(c, white, smoothstep(.27, .37, q.x)*.30);
      c = mix(c, vec3(.21, .10, .085), smoothstep(.034, .022, length(vec2(q.z, q.y+.010)))*step(.33, q.x));
    } else if(pt<12.5) {
      c = mix(c, vec3(.50, .29, .23), smoothstep(.0, .45, q.z)*smoothstep(.85, .5, abs(q.y))*smoothstep(1., .7, q.x)*.6);
      c = mix(c, vec3(.045, .035, .030), smoothstep(.84, .96, q.x));
    } else c = white;
  } else if(pt<25.5) {
    /* Squirrel: rusty, with a white belly and a frosted tail */
    vec3 rust = mix(vec3(.46, .170, .050), vec3(.25, .085, .030), smoothstep(.35, .7, n)), white = vec3(.76, .70, .61);
    c = rust;
    if (pt<20.5)c = mix(c, white, (sd<.5?smoothstep(.10, .20, q.x+j)*smoothstep(.24, .14, az):smoothstep(.24, .14, q.y+j))*.95);
    else if(pt<21.5) {
      c = mix(c, white, smoothstep(-.05, -.11, q.y+j*.5));
      c = mix(c, white, smoothstep(.115, .07, length(vec2(q.x-.135, q.y-.045)))*step(.1, az)*.35);
      c = mix(c, vec3(.06, .03, .025), smoothstep(.042, .026, length(vec2(q.z, q.y+.005)))*step(.33, q.x));
    } else if(pt<22.5)c = mix(rust*.75, vec3(.74, .42, .20), smoothstep(.45, 1., uShell)*.65);
    else if(pt<23.5)c = mix(rust*.8, vec3(.09, .04, .02), smoothstep(.45, .85, q.x));
    else if(pt<24.5) {
      /* An acorn in its cup */
      c = q.y>.0?mix(vec3(.13, .075, .035), vec3(.26, .16, .08), hair):vec3(.42, .20, .055);
      spec = q.y>.0?.05:.5;
    }
  } else if(pt<34.5) {
    /* Tawny owl: streaked brown and buff, with a round pale face rimmed in dark */
    vec3 buff = vec3(.60, .50, .37), brown = vec3(.270, .180, .110), deep = vec3(.110, .070, .042);
    if (pt<30.5) {
      /* Streaks down the breast, bars on the back */
      float front = smoothstep(-.05, .18, q.x+j);
      float w = atan(q.z, q.x)*7.+.7*vn(q.xy*6.);
      float streak = smoothstep(.30, .12, abs(fract(w)-.5))*smoothstep(.25, .55, vn(vec2(floor(w)*3.7, q.y*7.)));
      float bars = smoothstep(.45, .65, vn(vec2(q.z*7., q.y*24.)));
      c = mix(mix(brown, deep, bars*.7), mix(buff, deep, streak*.75), front);
    } else if(pt<31.5) {
      c = mix(brown, deep, smoothstep(.40, .62, vn(vec2(q.z*15., q.x*7.+q.y*5.))));
      c = mix(c, buff, smoothstep(.72, .82, vn(q.zx*21.+q.y*13.))*.5);
      float r = length(vec2(az-.140, (q.y-.005)*.95)), front = step(.03, q.x);
      c = mix(c, deep*.8, smoothstep(.262, .222, r)*front);
      vec3 disc = mix(buff*1.05, brown*1.3, smoothstep(.09, .20, r)*.6);
      disc *= .90+.14*sin(r*150.);
      c = mix(c, disc, smoothstep(.215, .195, r)*front);
      /* A pale X between the eyes, and shade around them */
      c = mix(c, buff*1.3, smoothstep(.030, .012, abs(az-.045-abs(q.y-.01)*.42))*smoothstep(.21, .12, abs(q.y))*front*.8);
      c = mix(c, deep, smoothstep(.108, .080, length(vec2(az-.148, q.y-.015)))*front*.55);
    } else if(pt<32.5) {
      vec4 s = scaleAt(vec2(q.x*8., q.y*4.5));
      c = mix(brown, deep, smoothstep(.45, .65, vn(vec2(q.x*26., q.y*5.)))*.8);
      c = mix(c, buff, .55*smoothstep(.76, .98, length(s.xy*vec2(.62, 1.55))));
    } else {
      c = pt<33.5?vec3(.52, .42, .20):buff*.8;
      spec = .25;
    }
    if (pt<32.5)c *= .82+.32*hair;
  } else if(pt<41.5) {
    /* Big dark eyes. The light in them always faces us, which keeps them alive */
    vec3 look = normalize(uCP-vP);
    c = mix(vec3(.006, .004, .004), vec3(.10, .045, .020), smoothstep(.75, .2, dot(N, normalize(look+vec3(0., .5, 0.)))));
    c = mix(c, vec3(2.6), smoothstep(.972, .986, dot(N, normalize(look+vec3(-.30, .55, 0.)))));
    spec = 0.;
  } else {
    /* Washi: soft fibres, a printed band of waves along the hull, creases where it was folded */
    vec3 print_ = sd<.5?vec3(.030, .085, .240):sd<1.5?vec3(.560, .060, .030):sd<2.5?vec3(.150, .260, .070):vec3(.620, .330, .045);
    float fibre = vn(q.xy*vec2(9., 60.)+q.z*31.)*.5+vn(q.yx*vec2(11., 70.)+3.)*.5;
    c = vec3(.93, .89, .80)*(.90+.16*fibre);
    if (pt<50.5) {
      vec2 k = vec2(q.x*4.2, q.y*9.);
      float w = max(fwidth(k.x), fwidth(k.y)), line = mix(.45, smoothstep(.30, .62, seigaiha(k)), 1.-smoothstep(.10, .30, w));
      c = mix(c, mix(print_, c, line*.62), smoothstep(.0, .012, .345+.10*q.x*q.x-q.y));
    } else if(pt<51.5) {
      c = mix(c, print_, smoothstep(.115, .105, length(vec2(q.x, q.y-.42)))*.9);
      c *= .82+.24*smoothstep(.12, .6, q.y);
    } else c *= .50;
    c *= 1.-.30*smoothstep(.018, .004, abs(q.x));
    spec = .02;
  }
  if (vI.z>0.) {
    float strand = pt>21.5&&pt<22.5?vn(q.xy*52.+q.z*61.):hair;
    /* Short hair around the eyes, so they stay open to the light */
    vec3 eye = pt<5.5?vec3(.500, .685, .198):pt<11.5?vec3(.130, .055, .196):pt<21.5?vec3(.135, .045, .168):vec3(.292, .015, .148);
    bool face = pt<5.5||pt>10.5&&pt<11.5||pt>20.5&&pt<21.5||pt>30.5&&pt<31.5;
    if (uShell>0.) {
      if (face&&length(vec3(q.xy, az)-eye)<(pt>30.?.092:.074))discard;
      al = smoothstep(.22+.42*uShell, .36+.42*uShell, strand)*(1.-.35*uShell);
      if (al<.03)discard;
    }
    c *= mix(.70, 1.12, uShell)*(.84+.32*strand);
  } else if(uShell>0.)discard;
}
`;

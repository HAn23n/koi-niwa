/** Paper lanterns, the light they throw, fireflies, snowflakes, and the handwriting on wish lanterns. */
import { fireflies } from '@/domain/animals/insects';
import { BURN, RISE, type Shell, shells } from '@/domain/fireworks';
import { viewport } from '@/domain/camera';
import { TORO, deckLamps, floatLamps } from '@/domain/pond';
import { graphics } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { light, sky } from '@/domain/sky';
import { WISH_COLORS, wishes } from '@/domain/wishes';
import { world } from '@/domain/world';
import { gl, gpuReady, register, tex } from '@/engine/gpu';
import { type Geometry, changed, mesh, setIdx, upload, vert } from '@/engine/mesh';
import { glowProgram } from '@/engine/shaders/sprites';
import { lampUniforms, bindProgram } from '@/engine/uniforms';
import { clamp, hash, mix3 } from '@/shared/math';
import { FOCAL, IMG_W, toWorld } from '@/shared/projection';

/** Room for every lamp and wish at once: 18 lanterns of 56 vertices. */
export const lampMesh = mesh(1100);
let lIdx: number[] = [],
  lNeed = true;

/** Snow, fireflies and lamps need about 700; the rest is for fireworks. */
const MAX_SPRITES = 3200;
/** Point sprites: position + size, colour + kind. */
export const sprites = register({
  d: new Float32Array(MAX_SPRITES * 8),
  n: 0,
  vao: null! as WebGLVertexArrayObject,
  vb: null! as WebGLBuffer,
  create() {
    this.vao = gl.createVertexArray()!;
    this.vb = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
    }
    gl.bindVertexArray(null);
  },
  destroy() {
    gl.deleteVertexArray(this.vao);
    gl.deleteBuffer(this.vb);
  },
});

/** The writing on the lanterns: one canvas with six squares, kept so it can be uploaded again. */
function inkCanvas() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const x = c.getContext('2d')!;
  x.fillStyle = '#f3dfb4';
  x.fillRect(0, 0, 768, 512);
  return x;
}
export const ink = register({
  ctx: null! as CanvasRenderingContext2D,
  tex: null! as WebGLTexture,
  create() {
    this.ctx ??= inkCanvas();
    this.tex = tex(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null);
    sendInk();
  },
  destroy() {
    gl.deleteTexture(this.tex);
  },
});

function sendInk() {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, ink.tex);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, ink.ctx.canvas);
}

/** Writes a wish on lantern `slot`, breaking Thai text between words. */
export function inkText(t: string, slot: number, ci: number) {
  const X = (slot % 3) * 256,
    Y = ((slot / 3) | 0) * 256,
    { paper, ink: fg } = WISH_COLORS[ci],
    x = ink.ctx;
  x.fillStyle = paper;
  x.fillRect(X, Y, 256, 256);
  x.strokeStyle = fg;
  x.globalAlpha = 0.55;
  x.lineWidth = 9;
  x.strokeRect(X + 6, Y + 6, 244, 244);
  x.globalAlpha = 1;
  x.fillStyle = fg;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  let W: string[];
  try {
    W = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(t)].map((s) => s.segment);
  } catch {
    W = t.split(/(\s+)/);
  }
  let L: string[] = [],
    fs = 62;
  for (; fs >= 26; fs -= 4) {
    x.font = `600 ${fs}px "Noto Sans Thai","Leelawadee UI",system-ui,sans-serif`;
    L = [''];
    for (const w of W) {
      if (x.measureText(L[L.length - 1] + w).width > 214 && L[L.length - 1]) L.push(w.trimStart());
      else L[L.length - 1] += w;
    }
    if (L.length * fs * 1.3 < 196 && L.every((l) => x.measureText(l).width < 218)) break;
  }
  L.forEach((l, i) => x.fillText(l, X + 128, Y + 140 + (i - (L.length - 1) / 2) * fs * 1.3, 222));
  if (gpuReady()) sendInk();
}

/** A paper lantern, 1.32 times as high as `h`. Drawn into the lamps of this frame, or into another mesh. */
export function lantern(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
  ink = -1,
  b: Geometry = lampMesh,
  idx = lNeed ? lIdx : null,
) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    P = (a: number, u: number, d: number) => [x + a * c - d * s, y + u, z + a * s + d * c],
    Q = (p: number[][], n: number[], m: number, uv: number[][]) => {
      const o = b.n;
      p.forEach((v, i) =>
        vert(b, ...v, ...n, ...uv[i], m === 5 && ink >= 0 ? 5.5 : m, m === 5 && ink >= 0 ? ink : 0.3, 0, 0),
      );
      idx?.push(o, o + 1, o + 2, o, o + 2, o + 3);
    },
    U = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    k = w / 2;
  for (const [i, j] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ]) {
    const ov = ink >= 0 ? 1.1 : 1.32,
      n = [i * c - j * s, 0, i * s + j * c],
      e = (t: number, u: number) => P(i * k - j * k * t, u, j * k + i * k * t);
    Q([e(-1, 0.012), e(1, 0.012), e(1, h), e(-1, h)], n, 5, U);
    const r2 = k * ov,
      f = (t: number, u: number, q: number) => P(i * q - j * q * t, u, j * q + i * q * t);
    Q(
      [f(-1, h, r2), f(1, h, r2), f(1, h * 1.32, k * 0.18), f(-1, h * 1.32, k * 0.18)],
      [n[0] * 0.6, 0.8, n[2] * 0.6],
      1,
      [
        [0, 0],
        [0.1, 0],
        [0.1, 0.1],
        [0, 0.1],
      ],
    );
    Q([f(-1, 0, r2 * 0.95), f(1, 0, r2 * 0.95), f(1, 0.014, r2 * 0.95), f(-1, 0.014, r2 * 0.95)], n, 1, [
      [0, 0],
      [0.1, 0],
      [0.1, 0.02],
      [0, 0.02],
    ]);
  }
  Q(
    [
      P(-k * 0.18, h * 1.32, -k * 0.18),
      P(k * 0.18, h * 1.32, -k * 0.18),
      P(k * 0.18, h * 1.32, k * 0.18),
      P(-k * 0.18, h * 1.32, k * 0.18),
    ],
    [0, 1, 0],
    1,
    [
      [0, 0],
      [0.1, 0],
      [0.1, 0.1],
      [0, 0.1],
    ],
  );
  Q(
    [
      P(-k * 1.3, 0.013, -k * 1.3),
      P(k * 1.3, 0.013, -k * 1.3),
      P(k * 1.3, 0.013, k * 1.3),
      P(-k * 1.3, 0.013, k * 1.3),
    ],
    [0, 1, 0],
    1,
    [
      [0, 0],
      [0.1, 0],
      [0.1, 0.1],
      [0, 0.1],
    ],
  );
}

/** Each firework opens in one colour and fades into another. */
const SPARKS = [
  { open: [1, 0.3, 0.16], late: [1, 0.72, 0.3] },
  { open: [1, 0.78, 0.36], late: [0.9, 0.42, 0.1] },
  { open: [0.36, 0.95, 0.62], late: [1, 0.8, 0.4] },
  { open: [0.36, 0.58, 1], late: [0.85, 0.75, 1] },
  { open: [1, 0.42, 0.72], late: [0.6, 0.36, 1] },
];
type Glow = (x: number, y: number, z: number, size: number, r: number, g: number, b: number, kind: number) => void;

/** A chrysanthemum of sparks, each trailing a tail that droops as it burns out. */
function firework(s: Shell, glow: Glow) {
  if (s.t < RISE) {
    for (let j = 0; j < 7; j++) {
      const u = Math.max(0, s.t - j * 0.028) / RISE,
        k = 1 - j / 7;
      glow(s.x + 0.012 * Math.sin(u * 19), 0.2 + (s.y - 0.2) * u * (2 - u), s.z, 0.1 * k, k, 0.7 * k, 0.34 * k, 0);
    }
    return;
  }
  const age = s.t - RISE,
    { open, late } = SPARKS[s.hue],
    flash = Math.max(0, 1 - age / 0.35),
    haze = 0.16 * Math.max(0, 1 - age / 1.5),
    color = mix3(open, late, clamp(age / 1.3, 0, 1));
  if (flash) glow(s.x, s.y, s.z, 2.6, open[0] * flash, open[1] * flash, open[2] * flash, 1);
  // The smoke keeps some of the light.
  if (haze) glow(s.x, s.y, s.z, 2, color[0] * haze, color[1] * haze, color[2] * haze, 1);
  const COUNT = 84;
  for (let i = 0; i < COUNT; i++) {
    // An inner and an outer ball, each evenly covered.
    const inner = i % 4 === 0,
      up = 1 - (2 * (i + 0.5)) / COUNT,
      around = i * 2.39996 + s.seed,
      out = Math.sqrt(1 - up * up),
      reach = (inner ? 0.24 : 0.5) * (0.92 + 0.16 * hash(s.seed, i)),
      life = BURN * (0.72 + 0.28 * hash(s.seed + 2, i)),
      twinkle = age > life * 0.6 ? 0.45 + 0.55 * hash(i, (world.time * 18) | 0) : 1,
      [r, g, b] = inner ? [0.8, 0.69, 0.48] : color;
    if (age > life) continue;
    for (let j = 0; j < 6; j++) {
      const a = age - j * 0.055 * (1 + age * 0.5);
      if (a < 0) break;
      const far = reach * (1 - Math.exp(-a * 2.9)),
        // All of them start in one place, where their light adds up.
        k = Math.min(1, 0.08 + age * 2.6) * (1 - age / life) ** 1.25 * (1 - j / 6) ** 1.6 * twinkle;
      glow(
        s.x + Math.cos(around) * out * far,
        s.y + up * far - 0.075 * a * a,
        s.z + Math.sin(around) * out * far * 0.7,
        j ? 0.075 : 0.13,
        r * k,
        g * k,
        b * k,
        0,
      );
    }
  }
}

export function buildLamps() {
  lampMesh.n = 0;
  lNeed = changed('lamp', [deckLamps().length, floatLamps().length, light.lampK > 0.2567, wishes.length].join('|'));
  if (lNeed) lIdx = [];
  lampUniforms.fill(0);
  sprites.n = 0;
  const glow = (x: number, y: number, z: number, sz: number, r: number, g: number, b: number, k: number) => {
    if (sprites.n < MAX_SPRITES) sprites.d.set([x, y, z, sz, r, g, b, k], sprites.n++ * 8);
  };
  let i = 0;
  const one = (x: number, y: number, z: number, w: number, h: number, yaw: number) => {
    lantern(x, y, z, w, h, yaw);
    const fl = 0.9 + 0.07 * Math.sin(world.time * 7.3 + i * 3) + 0.05 * Math.sin(world.time * 13.1 + i);
    // The shaders have room for five of these lights; lamps beyond that glow without lighting the garden.
    if (i < 5) lampUniforms.set([x, y + h * 0.5, z, 1.5 * fl], i * 4);
    if (light.lampK > 0.02)
      glow(x, y + h * 0.5, z, w * 7.5, 1 * light.lampK * fl, 0.5 * light.lampK * fl, 0.16 * light.lampK * fl, 1);
    i++;
  };
  const deck = (q: number[], j: number) => one(q[0], q[1] + 0.002, q[2], 0.125, 0.17, 0.25 + j * 0.4);
  const g = clamp((light.lampK - 0.25) * 3, 0, 1);
  const float = ([x, z]: number[], j: number) =>
    one(
      x + Math.sin(world.time * 0.11 + j * 2) * 0.1,
      0.006 + 0.003 * Math.sin(world.time * 1.3 + j) - 0.16 * (1 - g),
      z + Math.cos(world.time * 0.09 + j) * 0.07,
      0.115,
      0.125,
      j * 1.1 + world.time * 0.04,
    );
  // Those the pond has always had come first, so they are the ones that cast light.
  const onDeck = deckLamps(),
    afloat = light.lampK > 0.2567 ? floatLamps() : [];
  onDeck.slice(0, 2).forEach(deck);
  afloat.slice(0, 3).forEach(float);
  onDeck.slice(2).forEach((q, j) => deck(q, j + 2));
  afloat.slice(3).forEach((q, j) => float(q, j + 3));
  wishes.forEach((w, j) => {
    const k = w.k,
      sc = 0.75 + 0.25 * k,
      fl = 0.93 + 0.05 * Math.sin(world.time * 6.3 + j * 2),
      L = Math.max(light.lampK, 0.15) * k;
    lantern(
      w.x,
      0.004 + 0.003 * Math.sin(world.time * 1.2 + j) - 0.22 * (1 - k),
      w.z,
      0.165 * sc,
      0.2 * sc,
      w.yaw,
      w.slot,
    );
    if (j >= wishes.length - 2) lampUniforms.set([w.x, 0.11, w.z, 1.5 * fl * k], (6 + wishes.length - 1 - j) * 4);
    glow(w.x, 0.11, w.z, 1.15, L * fl, 0.52 * L * fl, 0.18 * L * fl, 1);
  });
  if (settings.toro) {
    const fl = 0.92 + 0.06 * Math.sin(world.time * 6.1 + 2),
      h = 0.055 + 0.1 + 0.118;
    lampUniforms.set([TORO[0], h, TORO[1] + 0.06, 1.25 * fl], 20);
    if (light.lampK > 0.02)
      glow(
        TORO[0],
        h,
        TORO[1] + 0.07,
        0.72,
        0.9 * light.lampK * fl,
        0.46 * light.lampK * fl,
        0.15 * light.lampK * fl,
        1,
      );
  }
  if (settings.glowShroom && light.night > 0.05)
    for (const [px, py] of [
      [640, 384],
      [1165, 436],
      [118, 692],
      [1705, 652],
    ]) {
      const w = toWorld(px, py);
      glow(w[0], 0.07, w[1] + 0.02, 0.42, 0.02 * light.night, 0.26 * light.night, 0.2 * light.night, 1);
    }
  if (settings.theme === 'winter') {
    const n =
        (Math.min(560, settings.leaves * (settings.weather === 'rain' ? settings.rainAmt * 330 : 120)) *
          Math.max(0.5, graphics.petals)) |
        0,
      a = light.amb,
      wd = settings.wind * (settings.weather === 'rain' ? 0.55 : 0.16);
    for (let i = 0; i < n; i++) {
      const h = hash(i, 1),
        h2 = hash(i, 2),
        h3 = hash(i, 3),
        v = 0.26 + 0.22 * h,
        yy = (h2 * 2.9 + world.time * v) % 2.9,
        x =
          ((((h3 * 6.4 + world.time * wd * (0.7 + 0.6 * h) + Math.sin(world.time * 0.7 + i) * 0.1) % 6.4) + 6.4) %
            6.4) -
          3.2;
      glow(
        x,
        2.75 - yy,
        -5.6 + 4.0 * hash(i, 4) + Math.sin(world.time * 0.5 + i * 2) * 0.08,
        0.016 + 0.016 * h2,
        0.62 * a[0] + 0.06,
        0.66 * a[1] + 0.06,
        0.72 * a[2] + 0.06,
        -1,
      );
    }
  }
  const k =
    settings.theme === 'winter'
      ? 0
      : clamp(light.night * 1.05, 0, 1) * (1 - world.wet) + (sky.phase === 'dusk' ? 0.35 * (1 - world.wet) : 0);
  if (k > 0.03)
    for (let i = 0; i < settings.fireflies; i++) {
      const p = fireflies[i],
        t = world.time * p.s,
        bl = Math.max(0, Math.sin(world.time * p.f + p.a)) ** 2 * Math.min(1, k);
      if (bl < 0.02) continue;
      glow(
        p.x + Math.sin(t * 2 + p.a) * 0.35 + Math.sin(t * 5.1 + p.b) * 0.08,
        Math.max(0.05, p.y + Math.sin(t * 3.1 + p.b) * 0.16),
        p.z + Math.cos(t * 1.7 + p.b) * 0.3,
        0.15,
        0.62 * bl,
        0.95 * bl,
        0.2 * bl,
        0,
      );
    }
  for (const s of shells) if (s.t > 0) firework(s, glow);
  upload(lampMesh);
  if (lNeed) setIdx(lampMesh, lIdx);
  if (sprites.n) {
    gl.bindBuffer(gl.ARRAY_BUFFER, sprites.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprites.d, 0, sprites.n * 8);
  }
}

export function drawGlow(mode: number, w: number) {
  if (!sprites.n) return;
  bindProgram(glowProgram);
  gl.uniform1i(glowProgram.u.uMode, mode);
  gl.uniform1f(glowProgram.u.uPx, (FOCAL / (IMG_W * viewport.rect[2])) * w);
  gl.bindVertexArray(sprites.vao);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.depthMask(false);
  gl.drawArrays(gl.POINTS, 0, sprites.n);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
}

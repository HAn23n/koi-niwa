/**
 * Measures the pond on real hardware: how evenly frames arrive, how long the processor works per frame, and how long
 * the graphics card spends on each pass. Run `npm run dev` and open /tests/bench/ in the browser to test,
 * or /tests/bench/?place=mine for the player's own garden.
 */
import { startPond } from '@/app/pond';
import { applySettings } from '@/app/applySettings';
import { app } from '@/app/state';
import { cam } from '@/domain/camera';
import { starterCells } from '@/domain/garden/cells';
import { moveOrbit, orbit, resetOrbit, turnPlot } from '@/domain/garden/orbit';
import { openPlot } from '@/domain/garden/plot';
import { buildShore } from '@/domain/garden/ponds';
import { DEFAULTS, settings, type Settings } from '@/domain/settings';
import { createOverlay } from '@/ui/overlay';
import { shadow } from '@/engine/shadow';
import { targets } from '@/engine/viewport';
import { water } from '@/engine/water';

const canvas = document.querySelector('canvas')!,
  out = document.querySelector('pre')!;
const lines: string[] = [];
const say = (text: string) => {
  lines.push(text);
  out.textContent = lines.join('\n');
};
const stats = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b),
    at = (q: number) => s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? 0;
  return { avg: v.reduce((a, b) => a + b, 0) / (v.length || 1), p50: at(0.5), p95: at(0.95), p99: at(0.99) };
};
const ms = (n: number) => n.toFixed(2).padStart(6);

localStorage.clear();
const mine = new URLSearchParams(location.search).get('place') === 'mine';
if (mine) openPlot();
/** Runs before every frame, to move the camera. */
let beforeFrame = () => {};
let frameWork: number[] = [],
  gaps: number[] = [],
  calls = 0,
  triangles = 0,
  last = 0,
  on = false;
/** A hidden page gets no animation frames, so the bench paces itself at 60 per second there. */
const pump = new MessageChannel();
let queued: { fn: FrameRequestCallback }[] = [],
  tick = 0,
  posted = false;
const post = () => {
  if (!posted) pump.port2.postMessage(0);
  posted = true;
};
pump.port1.onmessage = () => {
  posted = false;
  const now = performance.now();
  if (queued.length && (flatOut || now >= tick)) {
    const run = queued;
    queued = [];
    tick = Math.max(tick + 1000 / 60, now);
    for (const q of run) q.fn(now);
  }
  if (queued.length) post();
};
const browserFrame = window.requestAnimationFrame.bind(window);
const nativeFrame = (fn: FrameRequestCallback) => {
  if (!document.hidden && !flatOut) return browserFrame(fn);
  queued.push({ fn });
  post();
  return queued.length;
};
/** Draws as fast as the machine can, waiting for the card after every frame. */
let flatOut = false;
window.requestAnimationFrame = (fn) =>
  nativeFrame((now) => {
    beforeFrame();
    const a = performance.now();
    fn(now);
    if (flatOut) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, onePixel);
    if (!on) return;
    frameWork.push(performance.now() - a);
    if (last) gaps.push(now - last);
    last = now;
  });

// eslint-disable-next-line prefer-const -- frames read it before it is set
let gl: WebGL2RenderingContext;
const onePixel = new Uint8Array(4);
startPond(canvas, createOverlay);
await new Promise<void>((done) => {
  const off = app.subscribe(() => {
    if (app.get().status === 'ready') {
      off();
      done();
    }
  });
});
gl = canvas.getContext('webgl2')!;
const info = gl.getExtension('WEBGL_debug_renderer_info');
say(`GPU  ${info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)}`);
say(
  `page ${innerWidth}x${innerHeight} dpr ${devicePixelRatio}  cores ${navigator.hardwareConcurrency}  visible ${document.visibilityState}`,
);

// One timer per framebuffer that gets bound: that is one per pass.
const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
say(`GPU timer ${timer ? 'yes' : 'no'}`);
const waiting: { q: WebGLQuery; name: string }[] = [],
  passes: Record<string, number> = {};
const nameOf = (f: WebGLFramebuffer | null): string => {
  if (!f) return 'final picture';
  for (const [k, t] of Object.entries(targets))
    if (
      t &&
      ('work' in t
        ? t.work === f || t.versions.some((v: { fbo: WebGLFramebuffer }) => v.fbo === f)
        : t.f === f || t.r === f)
    )
      return k;
  return water.fbo.includes(f) ? 'waves' : f === shadow.fbo ? 'shadow map' : 'other';
};
const bind = gl.bindFramebuffer.bind(gl);
let open = false;
const close = () => {
  if (open) gl.endQuery(timer.TIME_ELAPSED_EXT);
  open = false;
};
gl.bindFramebuffer = (target, f) => {
  if (timer && on && !flatOut && target !== gl.READ_FRAMEBUFFER) {
    close();
    const q = gl.createQuery()!;
    gl.beginQuery(timer.TIME_ELAPSED_EXT, q);
    open = true;
    waiting.push({ q, name: nameOf(f) });
  }
  bind(target, f);
};
for (const name of ['drawElements', 'drawElementsInstanced', 'drawArrays'] as const) {
  const original = (gl[name] as (...a: number[]) => void).bind(gl);
  (gl as never as Record<string, unknown>)[name] = (...a: number[]) => {
    calls++;
    triangles += name === 'drawArrays' ? 0 : (a[1] / 3) * (a[4] ?? 1);
    original(...a);
  };
}
const collect = () => {
  while (waiting.length && gl.getQueryParameter(waiting[0].q, gl.QUERY_RESULT_AVAILABLE)) {
    const { q, name } = waiting.shift()!;
    passes[name] = (passes[name] ?? 0) + gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
    gl.deleteQuery(q);
  }
};

if (mine) {
  const cells = starterCells(),
    took = Array.from({ length: 5 }, () => {
      const start = performance.now();
      buildShore(cells);
      return performance.now() - start;
    });
  say(`shaping the ponds${ms(stats(took).p50)} ms`);
}

/** Ways to move the camera: the whole garden is drawn again every frame. */
let beat = 0;
const MOVES: Record<string, () => void> = mine
  ? {
      moving: () => moveOrbit(Math.sin(performance.now() / 1000) * 3, -3),
      'turning, far out': () => {
        orbit.height = orbit.goalHeight = 8;
        turnPlot(0.015, true);
      },
      // The picture turns sharp in every pause.
      'stop and go': () => {
        if (beat++ % 50 < 25) turnPlot(0.015, true);
      },
    }
  : { moving: () => (cam.moved = true) };

/** What one frame costs when nothing waits for the screen. */
async function cost(name: string, patch: Partial<Settings>, eachFrame = () => {}) {
  resetOrbit();
  beforeFrame = eachFrame;
  Object.assign(settings, DEFAULTS, patch, { adapt: false, fps: 'max' });
  applySettings();
  await new Promise((done) => setTimeout(done, 1000));
  flatOut = true;
  await new Promise((done) => setTimeout(done, 500));
  gaps = [];
  last = 0;
  on = true;
  await new Promise((done) => setTimeout(done, 3000));
  on = flatOut = false;
  close();
  collect();
  const g = stats(gaps);
  say(`${name.padEnd(18)} ${ms(g.avg)} ms a frame, p99${ms(g.p99)}  (${(1000 / g.avg).toFixed(0)} fps)`);
}

async function run(name: string, patch: Partial<Settings>, eachFrame = () => {}, seconds = 6) {
  resetOrbit();
  beforeFrame = eachFrame;
  // Without lowering the quality by itself, or slow frames would hide.
  Object.assign(settings, DEFAULTS, patch, { adapt: false });
  applySettings();
  await new Promise((done) => setTimeout(done, 1500));
  frameWork = [];
  gaps = [];
  calls = triangles = last = 0;
  for (const k of Object.keys(passes)) delete passes[k];
  on = true;
  const poll = setInterval(collect, 5),
    start = performance.now();
  await new Promise((done) => setTimeout(done, seconds * 1000));
  on = false;
  close();
  const took = (performance.now() - start) / 1000;
  await new Promise((done) => setTimeout(done, 400));
  collect();
  clearInterval(poll);
  const frames = gaps.length + 1,
    g = stats(gaps),
    w = stats(frameWork),
    gpu = Object.entries(passes)
      .map(([k, v]) => [k, v / frames] as const)
      .sort((a, b) => b[1] - a[1]);
  say('');
  say(`${name}  canvas ${canvas.width}x${canvas.height}`);
  say(
    `  fps ${(frames / took).toFixed(1)}  gap p50${ms(g.p50)} p95${ms(g.p95)} p99${ms(g.p99)}  late ${gaps.filter((x) => x > g.p50 * 1.5).length}/${frames}`,
  );
  say(
    `  cpu avg${ms(w.avg)} p95${ms(w.p95)}   draws ${(calls / frames).toFixed(0)}  triangles ${(triangles / frames / 1000).toFixed(0)}k`,
  );
  say(
    `  gpu total${ms(gpu.reduce((a, [, v]) => a + v, 0))}   ${gpu.map(([k, v]) => `${k} ${v.toFixed(2)}`).join('  ')}`,
  );
}

const SCENES: Record<string, Partial<Settings>> = {
  'auto day': {},
  'sharp day': { quality: 'sharp' },
  'sharp night rain': { quality: 'sharp', time: 'night', weather: 'rain' },
};
for (const [name, patch] of Object.entries(SCENES)) {
  await run(name, patch);
  for (const [how, move] of Object.entries(MOVES)) await run(`${name}, ${how}`, patch, move);
}
await run('eco day', { quality: 'eco' });
for (const [how, move] of Object.entries(MOVES)) await run(`eco day, ${how}`, { quality: 'eco' }, move);
if (!mine) {
  await run('sharp sakura', { quality: 'sharp', theme: 'sakura' });
  await run('underwater', { quality: 'sharp', view: 'under' });
}
say('\nFlat out');
await cost('auto day', {});
for (const [how, move] of Object.entries(MOVES)) await cost(`auto, ${how}`, {}, move);
await cost('sharp day', { quality: 'sharp' });
if (!mine) {
  await cost('sharp sakura', { quality: 'sharp', theme: 'sakura' });
  await cost('underwater', { quality: 'sharp', view: 'under' });
}
await cost('sharp, full sway', { quality: 'custom', gSway: 'full' });
say('\ndone');
(window as never as { result: string }).result = lines.join('\n');

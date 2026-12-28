/** Measures how long the graphics card works on a frame, where the browser allows it. */
import { gl, register } from '@/engine/gpu';

interface TimerExtension {
  TIME_ELAPSED_EXT: number;
  GPU_DISJOINT_EXT: number;
}

const MAX_WAITING = 4;
let timer: TimerExtension | null = null,
  waiting: WebGLQuery[] = [],
  running = false,
  last: number | null = null;

register({
  create() {
    // After a lost context the old queries are gone with it.
    waiting = [];
    running = false;
    last = null;
    timer = gl.getExtension('EXT_disjoint_timer_query_webgl2') as TimerExtension | null;
  },
  destroy() {
    for (const q of waiting) gl.deleteQuery(q);
    waiting = [];
    running = false;
    last = null;
  },
});

export function startMeter() {
  if (!timer || running || waiting.length >= MAX_WAITING) return;
  const q = gl.createQuery()!;
  gl.beginQuery(timer.TIME_ELAPSED_EXT, q);
  waiting.push(q);
  running = true;
}

/** Ends the measurement. Answers the latest finished one in milliseconds, or null while there is none. */
export function stopMeter() {
  if (!timer || !running) return last;
  gl.endQuery(timer.TIME_ELAPSED_EXT);
  running = false;
  while (waiting.length && gl.getQueryParameter(waiting[0], gl.QUERY_RESULT_AVAILABLE)) {
    const q = waiting.shift()!;
    // The card changed speed or was busy with something else: the number means nothing.
    if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) last = Number(gl.getQueryParameter(q, gl.QUERY_RESULT)) / 1e6;
    gl.deleteQuery(q);
  }
  return last;
}

/** Shortens what browsers say is drawing, for example to "NVIDIA GeForce RTX 4050 Laptop GPU". */
export function shortCardName(raw: string) {
  // Chrome wraps it: ANGLE (maker, card (number) Direct3D11 vs_5_0 ps_5_0, driver)
  const inner = /^ANGLE \([^,]*, (.*), [^,]*\)$/.exec(raw)?.[1] ?? raw;
  return inner
    .replace(/^ANGLE Metal Renderer: /, '')
    .replace(/^Vulkan [\d.]+ \((.*)\)$/, '$1')
    .replace(/ (Direct3D|OpenGL).*$/, '')
    .replace(/ ?\(0x[0-9a-f]+\)/i, '')
    .trim();
}

/**
 * Whether drawing happens on the small graphics unit inside the processor. Laptops with two often hand that one to
 * browsers, and a page cannot change it.
 */
export const isIntegrated = (card: string) =>
  /\b(Intel|UHD|Iris)\b/i.test(card)
    ? !/\bArc\b.*\b[AB]\d{3}/i.test(card)
    : /Radeon(\(TM\)| )?( Vega \d+)? Graphics/i.test(card);

export function cardName() {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return shortCardName(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? ''));
}

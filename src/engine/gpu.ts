/**
 * The one place that owns GPU objects. Everything registers here as a Resource that knows how to create and destroy
 * its handles, which gives three things: a clean shutdown, recovery after the browser drops the graphics context
 * (all handles are recreated from data kept in memory), and a live count the tests use to catch leaks.
 */
export let gl!: WebGL2RenderingContext;

export interface Resource {
  create(): void;
  destroy(): void;
  /** Second phase, after every resource was created. Programs use it so the driver can compile in parallel. */
  finish?(): void;
}
const resources = new Set<Resource>();
let ready = false;

export const gpuReady = () => ready;
export const resourceCount = () => resources.size;

export class NoWebGLError extends Error {}

/** Opens the context. Throws NoWebGLError when this browser or device cannot run the pond. */
export function openContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!context) throw new NoWebGLError('WebGL2 is not available');
  gl = context;
  enableExtensions();
}

function enableExtensions() {
  // Asking for an extension also enables it, so this runs again after a context loss.
  const float = gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');
  if (!float && !gl.isContextLost()) throw new NoWebGLError('Float render targets are not available');
}

export function register<T extends Resource>(resource: T): T {
  resources.add(resource);
  if (ready) {
    resource.create();
    resource.finish?.();
  }
  return resource;
}

export function release(resource: Resource) {
  if (resources.delete(resource) && ready) resource.destroy();
}

/**
 * Creates every registered resource. Runs at start and again after a context loss. Shaders compile side by side in
 * the driver where it can, and the page stays responsive while they do. Answers false if it was interrupted by
 * `signal` or by losing the context.
 */
export async function createResources(signal?: AbortSignal, progress?: (done: number) => void): Promise<boolean> {
  enableExtensions();
  for (const r of resources) r.create();
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  if (parallel) {
    const compiled = () => programs.filter((p) => gl.getProgramParameter(p.p, parallel.COMPLETION_STATUS_KHR)).length;
    for (let n = compiled(); !signal?.aborted && !gl.isContextLost() && n < programs.length; n = compiled()) {
      progress?.(n / programs.length);
      await new Promise((done) => setTimeout(done, 16));
    }
  }
  if (!signal?.aborted && !gl.isContextLost()) {
    for (const r of resources) r.finish?.();
    ready = true;
    return true;
  }
  // Interrupted: leave nothing behind.
  for (const r of resources) r.destroy();
  return false;
}

/** Frees every handle but keeps the registrations, so createResources can bring them back. */
export function destroyResources() {
  if (ready) for (const r of resources) r.destroy();
  ready = false;
}

/** After a context loss the handles are already gone; only the flag needs clearing. */
export function markLost() {
  ready = false;
}

/* ----- programs ----- */
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;

export interface Program extends Resource {
  p: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
}

const programs: Program[] = [];

export function prog(vertex: string, fragment: string): Program {
  let shaders: WebGLShader[] = [];
  const program: Program = {
    p: null!,
    u: {},
    create() {
      const p = (program.p = gl.createProgram()!);
      shaders = [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ].map(([type, source]) => {
        const shader = gl.createShader(type as number)!;
        gl.shaderSource(shader, HEAD + source);
        gl.compileShader(shader);
        gl.attachShader(p, shader);
        return shader;
      });
      gl.linkProgram(p);
    },
    finish() {
      if (!shaders.length) return;
      const p = program.p;
      const failed = !gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost();
      const log = failed
        ? [...shaders.map((s) => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(p)].filter(Boolean).join('\n')
        : '';
      for (const s of shaders) gl.deleteShader(s);
      shaders = [];
      if (failed) throw new Error(`Shader failed to build: ${log}`);
      program.u = {};
      const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0;
      for (let i = 0; i < count; i++) {
        const name = gl.getActiveUniform(p, i)!.name;
        program.u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
      }
      // No program has more than one block, so all of them can use the same slot.
      if (gl.getProgramParameter(p, gl.ACTIVE_UNIFORM_BLOCKS)) gl.uniformBlockBinding(p, 0, 0);
    },
    destroy() {
      for (const s of shaders) gl.deleteShader(s);
      shaders = [];
      gl.deleteProgram(program.p);
    },
  };
  programs.push(program);
  return register(program);
}

/** Numbers for a whole crowd at once, for a program with one uniform block. */
export function uniformBlock(floats: number) {
  let buffer: WebGLBuffer | null = null;
  return register({
    create() {
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
      gl.bufferData(gl.UNIFORM_BUFFER, floats * 4, gl.DYNAMIC_DRAW);
    },
    destroy() {
      gl.deleteBuffer(buffer);
      buffer = null;
    },
    fill(data: Float32Array, count = data.length) {
      gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, data, 0, count);
    },
    bind() {
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
    },
  });
}

/* ----- textures and render targets ----- */
export function tex(
  w: number,
  h: number,
  internal: number,
  format: number,
  type: number,
  data: ArrayBufferView | null,
) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

export function fbo(t: WebGLTexture) {
  const f = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return f;
}

/** An off-screen picture: `f` is drawn into, `t` is what comes out after `resolve`. */
export interface Target {
  t: WebGLTexture;
  f: WebGLFramebuffer;
  r: WebGLFramebuffer;
  w: number;
  h: number;
  free(): void;
}

/** What a scene is drawn into before `resolve` copies it to a texture: colour and depth, multisampled if asked. */
export interface Canvas3D {
  f: WebGLFramebuffer;
  free(): void;
}

export function canvas3D(w: number, h: number, samples: number): Canvas3D {
  const n = Math.min(samples, gl.getParameter(gl.MAX_SAMPLES) ?? samples),
    f = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  const buffers = (
    [
      [gl.RGBA8, gl.COLOR_ATTACHMENT0],
      [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
    ] as const
  ).map(([format, slot]) => {
    const b = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, b);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, format, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, b);
    return b;
  });
  return {
    f,
    free() {
      gl.deleteFramebuffer(f);
      for (const b of buffers) gl.deleteRenderbuffer(b);
    },
  };
}

/**
 * A texture to draw into. With `samples` it gets depth and smooth edges. Every target has buffers of its own: when two
 * shared them, the first picture was lost on some drivers.
 */
export function target(w: number, h: number, samples?: number): Target {
  const t = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null),
    r = fbo(t),
    canvas = samples === undefined ? null : canvas3D(w, h, samples);
  return {
    t,
    r,
    f: canvas?.f ?? r,
    w,
    h,
    free() {
      gl.deleteTexture(t);
      gl.deleteFramebuffer(r);
      canvas?.free();
    },
  };
}

export function begin(t: Target) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
  gl.viewport(0, 0, t.w, t.h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}

export function resolve(t: Target) {
  if (t.f === t.r) return;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.f);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.r);
  gl.blitFramebuffer(0, 0, t.w, t.h, 0, 0, t.w, t.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
}

export function bindTex(p: Program, name: string, t: WebGLTexture, unit: number) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.uniform1i(p.u[name], unit);
}

/** An empty vertex array for full-screen passes, which build their triangle from gl_VertexID. */
export const quad = register({
  vao: null as WebGLVertexArrayObject | null,
  create() {
    this.vao = gl.createVertexArray();
  },
  destroy() {
    gl.deleteVertexArray(this.vao);
  },
});

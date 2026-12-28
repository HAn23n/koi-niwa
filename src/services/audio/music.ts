/**
 * Everything the pond plays, synthesised live with Web Audio: seven records, water, rain, thunder and small sounds.
 * Notes are scheduled a little ahead and every voice stops itself, so nodes never pile up.
 */
import type { TrackId } from '@/domain/tracks';
import { clamp, rand } from '@/shared/math';

export function makeMusic(ctx: AudioContext, out: AudioNode) {
  const sr = ctx.sampleRate,
    hz = (m: number) => 440 * 2 ** ((m - 69) / 12),
    pick = <T>(a: readonly T[]) => a[(Math.random() * a.length) | 0];
  const G = (v: number, to: AudioNode) => {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(to);
    return g;
  };
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  comp.attack.value = 0.02;
  comp.release.value = 0.4;
  comp.connect(out);
  const mBus = G(1, comp),
    nature = G(1, comp);
  let dry = G(0.95, mBus);
  let nv = 1,
    ra = 1,
    dark = false,
    tc = ctx.currentTime + 1;
  /* Reverb */
  const ir = ctx.createBuffer(2, (sr * 4) | 0, sr);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr,
        k = 0.55 * Math.exp(-t * 0.9) + 0.06;
      lp += (Math.random() * 2 - 1 - lp) * k;
      d[i] = lp * Math.exp(-t * 1.55) * Math.min(1, t * 60);
    }
  }
  const rev = ctx.createConvolver();
  rev.buffer = ir;
  rev.connect(G(0.55, comp));
  const wBus = G(1, rev);
  let wet_ = G(1, wBus);
  const dl = ctx.createDelay(2),
    fb = G(0.32, dl),
    dlp = ctx.createBiquadFilter();
  dl.delayTime.value = 0.75;
  dlp.type = 'lowpass';
  dlp.frequency.value = 1900;
  dl.connect(dlp);
  dlp.connect(fb);
  dlp.connect(G(0.26, mBus));
  dlp.connect(G(0.22, wBus));
  let dIn = G(1, dl);
  /* Plucked string (Karplus-Strong) */
  const cache: Record<number, { b: AudioBuffer; r: number }> = {};
  function string(m: number) {
    if (cache[m]) return cache[m];
    const f = hz(m),
      N = Math.max(8, Math.round(sr / f - 0.5)),
      len = (sr * 4.5) | 0,
      b = ctx.createBuffer(1, len, sr),
      d = b.getChannelData(0);
    let lp = 0;
    const ex = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      lp += (Math.random() * 2 - 1 - lp) * 0.42;
      ex[i] = lp;
    }
    const p = (N * 0.18) | 0;
    let mean = 0;
    for (let i = 0; i < N; i++) {
      d[i] = ex[i] - ex[(i - p + N) % N];
      mean += d[i] / N;
    }
    for (let i = 0; i < N; i++) d[i] -= mean;
    const k = Math.pow(0.001, 1 / (f * 4.6));
    for (let i = N; i < len; i++) d[i] = k * 0.5 * (d[i - N] + d[i - N - 1 < 0 ? 0 : i - N - 1]);
    let mx = 0;
    for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(d[i]));
    for (let i = 0; i < len; i++) d[i] *= Math.min(1, (len - i) / (sr * 0.5)) / mx;
    return (cache[m] = { b, r: f / (sr / (N + 0.5)) });
  }
  function pluck(t: number, m: number, v: number, pan = 0) {
    const s = string(m),
      n = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner();
    n.buffer = s.b;
    n.playbackRate.value = s.r;
    f.type = 'lowpass';
    f.frequency.value = 1100 + v * 5200;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v * 0.5, t + 0.004);
    p.pan.value = pan;
    n.connect(f);
    f.connect(g);
    g.connect(p);
    p.connect(dry);
    p.connect(G(0.5, wet_));
    p.connect(G(0.45, dIn));
    n.start(t);
    n.stop(t + 4.5);
  }
  /* Soft pad */
  function pad(t: number, m: number, len: number, v: number) {
    const g = ctx.createGain(),
      f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 0.3;
    f.frequency.setValueAtTime(380, t);
    f.frequency.linearRampToValueAtTime(900, t + len * 0.5);
    f.frequency.linearRampToValueAtTime(360, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + len * 0.38);
    g.gain.setValueAtTime(v, t + len * 0.6);
    g.gain.linearRampToValueAtTime(0, t + len + 2.5);
    f.connect(g);
    g.connect(G(0.55, dry));
    g.connect(G(0.8, wet_));
    for (const [d, w] of [
      [-5, 'triangle'],
      [5, 'triangle'],
      [0, 'sine'],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = w;
      o.frequency.value = hz(m);
      o.detune.value = d;
      o.connect(f);
      o.start(t);
      o.stop(t + len + 2.6);
    }
  }
  /* Flute */
  const nb = ctx.createBuffer(2, (sr * 7) | 0, sr);
  for (let c = 0; c < 2; c++) {
    const d = nb.getChannelData(c);
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099;
      b1 = 0.963 * b1 + w * 0.2965;
      b2 = 0.57 * b2 + w * 1.0527;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
    }
    const x = (sr * 0.5) | 0;
    for (let i = 0; i < x; i++) {
      const k = i / x;
      d[i] = d[i] * Math.sqrt(k) + d[d.length - x + i] * Math.sqrt(1 - k);
    }
  }
  const loopEnd = 6.5,
    noise = (rate = 1) => {
      const n = ctx.createBufferSource();
      n.buffer = nb;
      n.loop = true;
      n.loopEnd = loopEnd;
      n.playbackRate.value = rate;
      return n;
    };
  function flute(t: number, m: number, len: number, v: number) {
    const o = ctx.createOscillator(),
      o2 = ctx.createOscillator(),
      g = ctx.createGain(),
      l = ctx.createOscillator(),
      lg = ctx.createGain(),
      f = hz(m);
    o.type = 'sine';
    o2.type = 'triangle';
    for (const q of [o, o2]) {
      q.frequency.setValueAtTime(f * 0.972, t);
      q.frequency.exponentialRampToValueAtTime(f, t + 0.16);
    }
    l.frequency.value = 4.7;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(f * 0.0075, t + Math.min(1.2, len * 0.7));
    l.connect(lg);
    lg.connect(o.frequency);
    lg.connect(o2.frequency);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.22);
    g.gain.linearRampToValueAtTime(v * 0.72, t + len * 0.7);
    g.gain.linearRampToValueAtTime(0, t + len + 0.35);
    o.connect(g);
    o2.connect(G(0.22, g));
    const n = noise(),
      bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f * 2;
    bp.Q.value = 2.2;
    n.connect(bp);
    bp.connect(G(0.35, g));
    g.connect(G(0.55, dry));
    g.connect(G(0.95, wet_));
    for (const q of [o, o2, l, n]) {
      q.start(t);
      q.stop(t + len + 0.4);
    }
  }
  /* Nature: running water and rain */
  const lay = (type: BiquadFilterType, fr: number, q: number, v: number, rate: number) => {
    const n = noise(rate),
      f = ctx.createBiquadFilter(),
      g = G(v, nature);
    f.type = type;
    f.frequency.value = fr;
    f.Q.value = q;
    n.connect(f);
    f.connect(g);
    n.start();
    return g;
  };
  lay('bandpass', 520, 0.7, 0.045, 0.9);
  lay('bandpass', 1500, 0.8, 0.018, 1.13);
  const falls = lay('bandpass', 1150, 0.45, 0, 1.21);
  const rg = [lay('highpass', 2600, 0.4, 0, 1.3), lay('bandpass', 900, 0.5, 0, 0.8)];
  function drip(t: number, v: number, pan: number, f0 = rand(520, 1250)) {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * rand(1.5, 2.1), t + 0.07);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0004, t + rand(0.09, 0.16));
    p.pan.value = pan;
    o.connect(g);
    g.connect(p);
    p.connect(nature);
    p.connect(G(0.7 * nv, rev));
    o.start(t);
    o.stop(t + 0.2);
  }
  /* Chords and melody (pentatonic in D) */
  const DRY = [
      [38, 57, 61, 64, 66],
      [35, 54, 57, 62, 66],
      [43, 55, 59, 62, 66],
      [40, 55, 59, 62, 64],
      [45, 57, 59, 64, 66],
    ],
    WET = [
      [35, 54, 57, 62, 66],
      [43, 55, 59, 62, 66],
      [40, 55, 59, 62, 64],
      [42, 54, 57, 61, 64],
    ],
    SC0 = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83],
    SKC = [
      [38, 57, 62, 67, 69],
      [43, 55, 58, 62, 67],
      [39, 55, 58, 62, 67],
      [46, 50, 58, 62, 67],
    ],
    SK1 = [62, 63, 67, 69, 70, 74, 75, 79, 81, 82];
  let SC = SC0,
    sak = false;
  let bar = 0,
    tb = ctx.currentTime + 0.15,
    pos = 4,
    td = tb + 1,
    rain = false,
    rest = 0;
  const B = 0.75,
    BL = 8 * B;
  function phrase(t: number, ch: number[]) {
    const den = rain ? 0.4 : 0.52;
    pluck(t, ch[0] + 12, 0.34, -0.15);
    pluck(t + B * 1.5, ch[1], 0.2, 0.2);
    if (Math.random() < 0.6) pluck(t + B * 4, ch[2], 0.2, -0.25);
    if (rest > 0) {
      rest--;
      if (Math.random() < 0.75) {
        const m = pick(sak ? [74, 75, 79, 81] : [74, 76, 78, 81]);
        flute(t + B, m - (rain ? 12 : 0), B * 3.2, 0.075);
        flute(
          t + B * 4.4,
          m - (rain ? 12 : 0) + (sak ? ({ 74: -4, 75: -1, 79: -4, 81: -2 }[m] ?? 0) : pick([-2, -5, -3])),
          B * 2.6,
          0.06,
        );
      }
      return;
    }
    for (let i = 0; i < 16; i++) {
      const on = i % 4 === 0 ? 1.35 : i % 2 === 0 ? 1 : 0.38;
      if (Math.random() > den * on) continue;
      pos = clamp(pos + pick([-2, -1, -1, 1, 1, 2, 0]), 0, SC.length - 1);
      if (i === 0 || i === 8) {
        const pc = ch.slice(1).map((x: number) => x % 12);
        for (let k = 0; k < 4 && !pc.includes(SC[pos] % 12); k++)
          pos = clamp(pos + (k % 2 ? -k - 1 : k + 1), 0, SC.length - 1);
      }
      const h = t + (i * B) / 2 + rand(-0.012, 0.018),
        v = rand(0.3, 0.52) * (i % 4 === 0 ? 1.12 : 0.86) * (rain ? 0.8 : 1);
      pluck(h, SC[pos], v, rand(-0.4, 0.4));
      if (Math.random() < 0.07 && pos > 1) pluck(h + 0.07, SC[pos - 2], v * 0.6, 0.1);
    }
    if (Math.random() < 0.28) rest = 1;
  }
  /* More instruments */
  const env = (g: GainNode, t: number, v: number, a: number, d: number) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(1e-4, v * 0.001), t + a + d);
  };
  const parts = (t: number, f: number, L: number[][], v: number, pan: number, wet: number, a = 0.003, cutf = 0) => {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    let into: AudioNode = p;
    if (cutf) {
      const q = ctx.createBiquadFilter();
      q.type = 'lowpass';
      q.frequency.value = cutf;
      q.connect(p);
      into = q;
    }
    p.connect(dry);
    p.connect(G(wet, wet_));
    for (const [h, k, d] of L) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = f * h;
      env(g, t, v * k, a, d);
      o.connect(g);
      g.connect(into);
      o.start(t);
      o.stop(t + a + d + 0.05);
    }
  };
  const piano = (t: number, m: number, v: number, pan = 0) => {
    const f = hz(m),
      d = 5.2 - (m - 48) * 0.055;
    parts(
      t,
      f,
      [
        [1, 0.62, d],
        [2.001, 0.26, d * 0.62],
        [3.004, 0.12, d * 0.42],
        [4.01, 0.055, d * 0.3],
        [5.02, 0.025, d * 0.2],
      ],
      v * 0.42,
      pan,
      0.55,
      0.006,
      900 + v * 2600,
    );
    if (v > 0.2) {
      const n = noise(1),
        g = ctx.createGain(),
        q = ctx.createBiquadFilter();
      q.type = 'lowpass';
      q.frequency.value = 420;
      env(g, t, v * 0.05, 0.002, 0.05);
      n.connect(q);
      q.connect(g);
      g.connect(dry);
      n.start(t);
      n.stop(t + 0.08);
    }
  };
  const rhodes = (t: number, m: number, v: number, len: number, pan = 0) => {
    const f = hz(m),
      c = ctx.createOscillator(),
      md = ctx.createOscillator(),
      mg = ctx.createGain(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner(),
      lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2300;
    c.frequency.value = f;
    md.frequency.value = f;
    mg.gain.setValueAtTime(f * 1.1 * v * 3, t);
    mg.gain.exponentialRampToValueAtTime(f * 0.06, t + 0.9);
    md.connect(mg);
    mg.connect(c.frequency);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v * 0.26, t + 0.008);
    g.gain.exponentialRampToValueAtTime(v * 0.09, t + len * 0.8);
    g.gain.linearRampToValueAtTime(0, t + len + 0.25);
    p.pan.value = pan;
    c.connect(lp);
    lp.connect(g);
    g.connect(p);
    p.connect(dry);
    p.connect(G(0.28, wet_));
    for (const o of [c, md]) {
      o.start(t);
      o.stop(t + len + 0.3);
    }
  };
  const mbox = (t: number, m: number, v: number, pan = 0) =>
    parts(
      t,
      hz(m),
      [
        [1, 0.6, 2.4],
        [3.01, 0.2, 1.0],
        [6.27, 0.07, 0.35],
        [9.1, 0.03, 0.15],
      ],
      v * 0.3,
      pan,
      0.6,
      0.001,
    );
  const mallet = (t: number, f: number, v: number, pan = 0) =>
    parts(
      t,
      f,
      [
        [1, 0.75, 0.55],
        [2.76, 0.1, 0.16],
        [3.93, 0.16, 0.09],
        [9.2, 0.05, 0.03],
      ],
      v * 0.42,
      pan,
      0.3,
      0.001,
    );
  const ching = (t: number, open: boolean, v: number) =>
    parts(
      t,
      2870,
      open
        ? [
            [1, 0.5, 1.5],
            [1.52, 0.3, 1.1],
            [2.31, 0.18, 0.6],
          ]
        : [
            [1, 0.5, 0.07],
            [1.52, 0.35, 0.05],
            [2.31, 0.2, 0.04],
          ],
      v * 0.12,
      0.25,
      0.5,
      0.001,
    );
  const sbass = (t: number, m: number, len: number, v: number) => {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      q = ctx.createBiquadFilter();
    o.type = 'triangle';
    o.frequency.value = hz(m);
    q.type = 'lowpass';
    q.frequency.value = 420;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.02);
    g.gain.setValueAtTime(v * 0.8, t + len * 0.7);
    g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(q);
    q.connect(g);
    g.connect(dry);
    o.start(t);
    o.stop(t + len + 0.05);
  };
  const kick = (t: number, v: number) => {
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.setValueAtTime(115, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    env(g, t, v, 0.003, 0.22);
    o.connect(g);
    g.connect(dry);
    o.start(t);
    o.stop(t + 0.3);
  };
  const hit = (t: number, type: BiquadFilterType, fr: number, v: number, d: number, w = 0) => {
    const n = noise(1.2),
      q = ctx.createBiquadFilter(),
      g = ctx.createGain();
    q.type = type;
    q.frequency.value = fr;
    q.Q.value = 0.8;
    env(g, t, v, 0.002, d);
    n.connect(q);
    q.connect(g);
    g.connect(dry);
    if (w) g.connect(G(w, wet_));
    n.start(t, rand(0, 5));
    n.stop(t + d + 0.05);
  };
  const crack = (t: number, len: number, v: number) => {
    for (let q = t; q < t + len; q += rand(0.03, 0.35)) hit(q, 'highpass', rand(1800, 5000), v * rand(0.3, 1), 0.006);
  };
  const needle = (t: number) => {
    hit(t, 'lowpass', 300, 0.35, 0.12);
    crack(t + 0.05, 0.9, 0.1);
  };
  /* The records. Each plays one bar and returns its length in seconds */
  let mem = 0;
  const near = (L: readonly number[], p: number) =>
    L.reduce((a: number, b: number) => (Math.abs(b - p) < Math.abs(a - p) ? b : a));
  const TRK: Record<TrackId, (t: number, bar: number) => number> = {
    garden(t: number, b: number) {
      sak = false;
      SC = SC0;
      const P = rain ? WET : DRY,
        ch = P[b % P.length];
      ch.slice(1).forEach((m, i) => pad(t, m, BL, (rain ? 0.036 : 0.032) * (i > 2 ? 0.7 : 1)));
      pad(t, ch[0], BL, 0.075);
      if (b > 0) phrase(t, ch);
      return BL;
    },
    sakura(t: number, b: number) {
      sak = true;
      SC = SK1;
      const ch = SKC[b % SKC.length];
      ch.slice(1).forEach((m, i) => pad(t, m, BL, 0.032 * (i > 2 ? 0.7 : 1)));
      pad(t, ch[0], BL, 0.075);
      if (b > 0) phrase(t, ch);
      return BL;
    },
    piano(t: number, b: number) {
      const C = [
          [38, 54, 57, 61, 66],
          [35, 50, 57, 61, 62],
          [43, 50, 59, 62, 66],
          [45, 52, 59, 62, 64],
          [38, 54, 57, 61, 69],
          [42, 52, 57, 61, 64],
          [43, 50, 59, 62, 69],
          [45, 50, 55, 59, 64],
        ],
        ch = C[b % 8],
        q = 0.84,
        n = 8;
      piano(t, ch[0], 0.42, -0.2);
      piano(t + 0.015, ch[0] + 12, 0.22, -0.2);
      [1, 2, 3, 2, 4, 3, 2].forEach((k, i) => {
        if (i < 3 || Math.random() < 0.72)
          piano(t + q * (i + 1) * 0.5 * 2 * 0.5 + rand(-0.01, 0.015) + q * 0.5, ch[k], rand(0.13, 0.22), -0.1);
      });
      if (b % 8 > 0) {
        const T = [66, 69, 71, 73, 74, 76, 78, 81, 83],
          k = 2 + ((Math.random() * 3) | 0);
        let u = q * (Math.random() < 0.5 ? 1 : 2),
          p = mem || 74;
        for (let i = 0; i < k && u < q * 7; i++) {
          p = near(
            i === 0
              ? ch
                  .slice(1)
                  .map((x) => x + 12)
                  .filter((x) => x > 65)
              : T,
            p + pick([-4, -2, -2, 2, 3, 5]),
          );
          piano(t + u + rand(0, 0.02), p, rand(0.26, 0.42), 0.15);
          u += q * pick([0.5, 1, 1, 1.5, 2]);
        }
        mem = p;
      }
      pad(t, ch[2], q * n, 0.012);
      return q * n;
    },
    lofi(t: number, b: number) {
      const q = 60 / 74,
        sw = 0.17 * q,
        C = [
          [50, 53, 57, 60, 64],
          [43, 53, 57, 59, 64],
          [48, 52, 55, 59, 62],
          [45, 52, 55, 58, 61],
        ],
        ch = C[b % 4];
      crack(t, q * 4, 0.022);
      rhodes(t, ch[1], 0.5, q * 2.2, -0.15);
      ch.slice(2).forEach((m, i) => rhodes(t + 0.012 * i, m, 0.42, q * 2.2, 0.1 * i));
      if (Math.random() < 0.7)
        ch.slice(2).forEach((m, i) => rhodes(t + q * 2.5 + sw + 0.01 * i, m, 0.3, q * 1.1, 0.1 * i));
      sbass(t, ch[0] - 12, q * 1.6, 0.3);
      sbass(t + q * 2.5 + sw, ch[0] - 12 + (Math.random() < 0.5 ? 7 : 0), q * 1.1, 0.24);
      if (b > 0) {
        kick(t, 0.55);
        if (Math.random() < 0.6) kick(t + q * 1.5 + sw, 0.28);
        kick(t + q * 2.5 + sw, 0.42);
        for (const k of [1, 3]) {
          hit(t + q * k + 0.012, 'bandpass', 1500, 0.16, 0.13, 0.25);
          hit(t + q * k + 0.012, 'highpass', 3800, 0.05, 0.1);
        }
        for (let i = 0; i < 8; i++)
          hit(t + q * i * 0.5 + (i % 2 ? sw : 0), 'highpass', 7600, i % 2 ? 0.02 : 0.034, 0.035);
      }
      if (b % 8 > 1) {
        const T = [67, 69, 72, 74, 76, 79, 81];
        let p = mem || 74;
        for (let i = 0; i < 8; i++)
          if (Math.random() < (i % 2 ? 0.26 : 0.34)) {
            p = near(T, p + pick([-5, -3, -2, 2, 3, 4]));
            rhodes(t + q * i * 0.5 + (i % 2 ? sw : 0) + 0.01, p, rand(0.26, 0.4), q * 0.9, 0.25);
          }
        mem = p;
      }
      return q * 4;
    },
    box(t: number, b: number) {
      const q = 0.46,
        C = [
          [55, 59, 62],
          [52, 55, 59],
          [48, 52, 55],
          [50, 54, 57],
          [55, 59, 62],
          [47, 50, 54],
          [48, 52, 57],
          [50, 54, 60],
        ],
        ch = C[((b / 2) | 0) % 8];
      mbox(t, ch[0] + 12, 0.42, -0.3);
      mbox(t + q, ch[1] + 12, 0.24, -0.1);
      mbox(t + q * 2, ch[2] + 12, 0.24, -0.1);
      if (b > 1) {
        const T = [74, 76, 79, 81, 83, 86, 88, 91];
        let p = mem || 83;
        const P = [
          [0, 1, 2],
          [0, 2],
          [0, 1.5, 2],
          [0, 0.5, 1, 2],
        ][(Math.random() * 4) | 0];
        P.forEach((u, i) => {
          p = near(
            i
              ? T
              : ch
                  .map((x) => x + 24)
                  .concat(ch.map((x) => x + 36))
                  .filter((x) => x > 73 && x < 92),
            p + pick([-5, -3, -2, 2, 3, 5]),
          );
          mbox(t + q * u + rand(0, 0.012), p, rand(0.42, 0.62), 0.2);
        });
        mem = p;
      }
      return q * 3 * (b % 16 === 15 ? 1.35 : 1);
    },
    moon(t: number, b: number) {
      const C = [
          [33, 52, 57, 59, 64],
          [29, 53, 57, 60, 64],
          [36, 52, 55, 60, 62],
          [31, 50, 55, 59, 62],
        ],
        ch = C[b % 4],
        L = 11;
      pad(t, ch[0] + 12, L, 0.085);
      ch.slice(1).forEach((m, i) => pad(t + i * 0.4, m, L, 0.03));
      if (b > 0) {
        const T = [69, 72, 74, 76, 79, 81, 84];
        let p = mem || 76,
          u = rand(0.6, 1.6);
        while (u < L - 2.4) {
          const d = pick([1.1, 1.6, 2.2, 3]);
          p = near(T, p + pick([-5, -3, -2, 2, 3, 5]));
          flute(t + u, p, d, rand(0.05, 0.085));
          u += d + pick([0.15, 0.3, 1.2]);
        }
        mem = p;
        if (Math.random() < 0.6) pluck(t + rand(1, 5), ch[2] + 12, 0.16, -0.4);
        if (Math.random() < 0.4) pluck(t + rand(5, 9), ch[3] + 12, 0.14, 0.4);
      }
      return L;
    },
    ranat(t: number, b: number) {
      const q = 0.4,
        F = (d: number) => 262 * 2 ** (d / 7),
        ST = [0, 1, 2, 4, 5],
        dg = (k: number) => {
          const o = Math.floor(k / 5);
          return ST[k - o * 5] + o * 7;
        };
      let p = mem || 7;
      const root = [0, 0, 4, 1][((b / 2) | 0) % 4];
      for (let i = 0; i < 8; i++) {
        if (i === 7 || Math.random() < 0.86) {
          p = clamp(p + pick([-2, -1, -1, 1, 1, 2]), 4, 13);
          if (i === 7) p = near([5, 7, 9, 10, 12], p);
          const f = F(dg(p)),
            v = rand(0.34, 0.5) * (i % 4 === 3 ? 1.2 : 1);
          mallet(t + q * i, f, v, 0.15);
          mallet(t + q * i + 0.004, f / 2, v * 0.8, -0.15);
          if (i === 7 && b % 2) {
            for (let k = 1; k < 9; k++) {
              mallet(t + q * i + k * 0.062, k % 2 ? f / 2 : f, v * (0.55 - 0.045 * k), k % 2 ? -0.15 : 0.15);
            }
          } else if (Math.random() < 0.16) mallet(t + q * i + q * 0.5, F(dg(p + pick([-1, 1]))), v * 0.6, 0.15);
        }
      }
      mem = p;
      ching(t + q * 3, true, 0.5);
      ching(t + q * 7, false, 0.6);
      mallet(t, F(root - 7), 0.3, -0.3);
      mallet(t + q * 4, F(root - 7), 0.22, -0.3);
      pad(t, 48 + [0, 0, 7, 2][((b / 2) | 0) % 4], q * 8, 0.02);
      return q * 8;
    },
  };
  /** Evens out how loud the records are. */
  const LEVEL: Record<TrackId, number> = {
    garden: 1,
    sakura: 1,
    piano: 1.7,
    lofi: 0.46,
    box: 1.5,
    moon: 1,
    ranat: 1.7,
  };
  let cur: TrackId = 'garden',
    started = false;
  function change(id: TrackId) {
    if (id === cur && started) return;
    const t = ctx.currentTime,
      old = [dry, wet_, dIn];
    if (started)
      old.forEach((g) => {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(g.gain.value, t);
        g.gain.linearRampToValueAtTime(0, t + 0.45);
      });
    setTimeout(() => old.forEach((g) => g.disconnect()), started ? 1500 : 0);
    const lv = LEVEL[id];
    dry = G(0.95 * lv, mBus);
    wet_ = G(lv, wBus);
    dIn = G(1, dl);
    cur = id;
    bar = 0;
    rest = 0;
    mem = 0;
    tb = t + (started ? 1.35 : 0.9);
    needle(t + (started ? 0.55 : 0.1));
    started = true;
  }
  return {
    comp,
    change,
    chime(pan: number) {
      const t = ctx.currentTime + 0.01;
      [
        [1, 0.5, 2.6],
        [2.76, 0.22, 1.4],
        [5.4, 0.08, 0.6],
      ].forEach(([h, v, d]) => {
        const o = ctx.createOscillator(),
          g = ctx.createGain(),
          p = ctx.createStereoPanner();
        o.frequency.value = 660 * h;
        env(g, t, v * 0.16, 0.003, d);
        p.pan.value = pan;
        o.connect(g);
        g.connect(p);
        p.connect(nature);
        p.connect(G(0.8 * nv, rev));
        o.start(t);
        o.stop(t + d + 0.05);
      });
    },
    purr(pan: number) {
      const t = ctx.currentTime + 0.02,
        n = noise(0.7),
        q = ctx.createBiquadFilter(),
        g = ctx.createGain(),
        am = ctx.createGain(),
        l = ctx.createOscillator(),
        lg = ctx.createGain(),
        p = ctx.createStereoPanner();
      q.type = 'lowpass';
      q.frequency.value = 230;
      l.frequency.value = 25;
      lg.gain.value = 0.5;
      am.gain.value = 0.5;
      l.connect(lg);
      lg.connect(am.gain);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.5, t + 0.25);
      g.gain.setValueAtTime(0.5, t + 1.5);
      g.gain.linearRampToValueAtTime(0, t + 2.1);
      p.pan.value = pan;
      n.connect(q);
      q.connect(am);
      am.connect(g);
      g.connect(p);
      p.connect(nature);
      for (const o of [n, l]) {
        o.start(t);
        o.stop(t + 2.2);
      }
    },
    chirp(pan: number) {
      const t0 = ctx.currentTime + 0.02;
      for (let k = 0; k < 3; k++) {
        const t = t0 + k * 0.17,
          o = ctx.createOscillator(),
          g = ctx.createGain(),
          p = ctx.createStereoPanner();
        o.frequency.setValueAtTime(5200, t);
        o.frequency.exponentialRampToValueAtTime(6300, t + 0.03);
        o.frequency.exponentialRampToValueAtTime(4700, t + 0.1);
        env(g, t, 0.05, 0.008, 0.1);
        p.pan.value = pan;
        o.connect(g);
        g.connect(p);
        p.connect(nature);
        p.connect(G(0.6 * nv, rev));
        o.start(t);
        o.stop(t + 0.14);
      }
    },
    /** A duck: a nasal note that falls, twice. */
    quack(pan: number) {
      const t0 = ctx.currentTime + 0.02;
      for (let k = 0; k < 2; k++) {
        const t = t0 + k * 0.22,
          o = ctx.createOscillator(),
          f = ctx.createBiquadFilter(),
          g = ctx.createGain(),
          p = ctx.createStereoPanner();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(430, t);
        o.frequency.exponentialRampToValueAtTime(250, t + 0.14);
        f.type = 'bandpass';
        f.frequency.value = 1150;
        f.Q.value = 3.5;
        env(g, t, 0.11, 0.015, 0.14);
        p.pan.value = pan;
        o.connect(f);
        f.connect(g);
        g.connect(p);
        p.connect(nature);
        o.start(t);
        o.stop(t + 0.18);
      }
    },
    /** An owl: two soft low notes, the second longer. */
    hoot(pan: number) {
      const t0 = ctx.currentTime + 0.02;
      for (const [at, len] of [
        [0, 0.3],
        [0.5, 0.75],
      ]) {
        const t = t0 + at,
          o = ctx.createOscillator(),
          g = ctx.createGain(),
          p = ctx.createStereoPanner();
        o.frequency.setValueAtTime(370, t);
        o.frequency.linearRampToValueAtTime(345, t + len);
        env(g, t, 0.07, 0.08, len);
        p.pan.value = pan;
        o.connect(g);
        g.connect(p);
        p.connect(nature);
        p.connect(G(0.9 * nv, rev));
        o.start(t);
        o.stop(t + len + 0.1);
      }
    },
    /** A firework bursting far away, with its crackle. */
    boom(pan: number) {
      const t = ctx.currentTime + 0.02,
        p = ctx.createStereoPanner();
      p.pan.value = pan;
      p.connect(nature);
      p.connect(G(0.6 * nv, rev));
      const burst = (at: number, type: BiquadFilterType, fr: number, v: number, len: number) => {
        const n = noise(0.6),
          f = ctx.createBiquadFilter(),
          g = ctx.createGain();
        f.type = type;
        f.frequency.value = fr;
        env(g, at, v, 0.004, len);
        n.connect(f);
        f.connect(g);
        g.connect(p);
        n.start(at);
        n.stop(at + len + 0.05);
      };
      burst(t, 'lowpass', 190, 0.7, 1.1);
      for (let i = 0; i < 9; i++) burst(t + rand(0.15, 1.1), 'highpass', 3200, rand(0.02, 0.06), 0.04);
    },
    /** The steady rush of the waterfall. */
    fall(on: boolean) {
      falls.gain.setTargetAtTime(on ? 0.035 : 0, ctx.currentTime, 0.6);
    },
    schedule(until: number) {
      while (tb < until) tb += TRK[cur](tb, bar++);
      while (tc < until) {
        if (dark && !rain) {
          const f = rand(3900, 4700),
            pn = rand(-0.8, 0.8),
            n = (3 + Math.random() * 3) | 0,
            o = ctx.createOscillator(),
            g = ctx.createGain(),
            p = ctx.createStereoPanner(),
            v = rand(0.004, 0.011);
          o.frequency.value = f;
          p.pan.value = pn;
          g.gain.setValueAtTime(0, tc);
          for (let i = 0; i < n; i++) {
            const a = tc + i * 0.062;
            g.gain.setValueAtTime(0, a);
            g.gain.linearRampToValueAtTime(v, a + 0.012);
            g.gain.linearRampToValueAtTime(0, a + 0.042);
          }
          o.connect(g);
          g.connect(p);
          p.connect(nature);
          o.start(tc);
          o.stop(tc + n * 0.062 + 0.05);
        }
        tc += rand(0.16, 0.7);
      }
      while (td < until) {
        drip(td, rand(0.012, 0.04), rand(-0.8, 0.8));
        td += rain ? rand(0.08, 0.4) : rand(0.9, 4.5);
      }
    },
    vols(m: number, n: number, r_: number, d: boolean, k: TrackId = 'garden') {
      change(k);
      nv = n;
      ra = r_;
      dark = d;
      const t = ctx.currentTime;
      mBus.gain.setTargetAtTime(m, t, 0.08);
      nature.gain.setTargetAtTime(n, t, 0.08);
      wBus.gain.setTargetAtTime(m, t, 0.08);
      this.rain(rain);
    },
    skipTo(t: number) {
      if (tb < t) tb = t + 0.1;
      if (tc < t) tc = t + 0.2;
      if (td < t) td = t + 0.2;
    },
    rain(v: boolean, t = ctx.currentTime) {
      rain = v;
      rg.forEach((g, i) => {
        g.gain.cancelScheduledValues(t);
        g.gain.setTargetAtTime(v ? [0.1, 0.085][i] * Math.min(1.5, 0.35 + 0.65 * ra) : 0, t, 1.1);
      });
    },
    knock(pan: number) {
      const t = ctx.currentTime + 0.01,
        p = ctx.createStereoPanner();
      p.pan.value = pan;
      p.connect(nature);
      p.connect(G(0.8 * nv, rev));
      for (const [f, v, d] of [
        [610, 0.2, 0.11],
        [1130, 0.1, 0.06],
        [1980, 0.05, 0.03],
      ]) {
        const o = ctx.createOscillator(),
          g = ctx.createGain();
        o.frequency.setValueAtTime(f * 1.05, t);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0003, t + d);
        o.connect(g);
        g.connect(p);
        o.start(t);
        o.stop(t + d + 0.02);
      }
    },
    thunder(v: number, wait: number) {
      const t = ctx.currentTime + wait,
        n = noise(0.5),
        f = ctx.createBiquadFilter(),
        g = ctx.createGain(),
        p = ctx.createStereoPanner();
      f.type = 'lowpass';
      f.Q.value = 0.6;
      f.frequency.setValueAtTime(260, t);
      f.frequency.exponentialRampToValueAtTime(70, t + 5);
      p.pan.value = rand(-0.5, 0.5);
      g.gain.setValueAtTime(0, t);
      let q = t;
      for (let i = 0; i < 7; i++) {
        q += rand(0.15, 0.7);
        g.gain.linearRampToValueAtTime(v * rand(0.25, 0.8) * Math.exp(-i * 0.34), q);
      }
      g.gain.linearRampToValueAtTime(0, q + 2.4);
      n.connect(f);
      f.connect(g);
      g.connect(p);
      p.connect(nature);
      p.connect(G(0.5 * nv, rev));
      n.start(t);
      n.stop(q + 2.5);
    },
    plop(pan: number, v: number) {
      const t = ctx.currentTime;
      drip(t + 0.01, v, pan, rand(300, 460));
      drip(t + 0.06, v * 0.5, pan, rand(560, 820));
    },
  };
}

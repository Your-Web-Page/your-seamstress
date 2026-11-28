'use client';

import { useEffect, useRef } from 'react';

type Stitch = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  s: number;
  shade: number;
};

type Plan = {
  W: number;
  H: number;
  N: number;
  T: number;
  cam: { D: number; n: number; x: Float32Array<ArrayBufferLike>; y: Float32Array<ArrayBufferLike> };
  ax: Float32Array;
  ay: Float32Array;
  bx: Float32Array;
  by: Float32Array;
  s: Float32Array;
  shade: Uint8Array;
};

type StitchedWordmarkProps = {
  className?: string;
  text: string;
};

const CFG = {
  spacing: 3.0,
  thread: 2.7,
  stitch: 9.5,
  inset: 1.3,
  angle: (38 * Math.PI) / 180,
  front: 20,
  jitter: 5,
  glow: 80,
  minPiece: 2.8,
  // 1 = the original pasted pacing; 3 = half the previous (6) pace.
  speed: 3,
  viewW: 700,
  viewH: 132,
  // Slightly inset from the sides so the wordmark has equal padding all around.
  fullW: 1133,
};

const TAU = Math.PI * 2;

type Palette = {
  colors: string[];
  edge: string;
  shadow: string;
  hole: string;
  light: string;
  sheen: string;
  sheenSoft: string;
};

function lerpHex(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

function readPalette(el: HTMLElement): Palette {
  const styles = getComputedStyle(el);
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  const shades = [
    read('--hero-thread-1', '#e9d8c6'),
    read('--hero-thread-2', '#f3e6d6'),
    read('--hero-thread-3', '#eddecb'),
  ];
  const fresh = read('--hero-thread-fresh', '#fff8ee');
  const colors = shades.flatMap((shade) =>
    [0, 1, 2, 3].map((level) => lerpHex(shade, fresh, level / 3)),
  );
  return {
    colors,
    edge: read('--hero-thread-edge', '#a58e7d'),
    shadow: read('--hero-thread-shadow', 'rgba(10, 0, 6, 0.55)'),
    hole: read('--hero-thread-hole', 'rgba(14, 2, 8, 0.85)'),
    light: read('--hero-thread-light', 'rgba(255, 255, 255, 0.4)'),
    sheen: read('--hero-thread-sheen', 'rgba(255, 248, 238, 0.85)'),
    sheenSoft: read('--hero-thread-sheen-soft', 'rgba(255, 248, 238, 0)'),
  };
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

class Heap {
  k: number[] = [];
  v: number[] = [];
  lastKey = 0;

  size(): number {
    return this.k.length;
  }

  push(key: number, val: number): void {
    const k = this.k;
    const v = this.v;
    let i = k.length;
    k.push(key);
    v.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= key) break;
      k[i] = k[p];
      v[i] = v[p];
      i = p;
    }
    k[i] = key;
    v[i] = val;
  }

  pop(): number {
    const k = this.k;
    const v = this.v;
    const topV = v[0];
    this.lastKey = k[0];
    const lk = k.pop() as number;
    const lv = v.pop() as number;
    const n = k.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && k[c + 1] < k[c]) c += 1;
        if (k[c] >= lk) break;
        k[i] = k[c];
        v[i] = v[c];
        i = c;
      }
      k[i] = lk;
      v[i] = lv;
    }
    return topV;
  }
}

const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function thinMask(mask: Uint8Array, W: number, H: number): Uint8Array {
  const img = Uint8Array.from(mask);
  for (let x = 0; x < W; x += 1) {
    img[x] = 0;
    img[(H - 1) * W + x] = 0;
  }
  for (let y = 0; y < H; y += 1) {
    img[y * W] = 0;
    img[y * W + W - 1] = 0;
  }
  let pts: number[] = [];
  for (let i = 0; i < img.length; i += 1) if (img[i]) pts.push(i);
  let changed = true;
  while (changed) {
    changed = false;
    for (let pass = 0; pass < 2; pass += 1) {
      const del: number[] = [];
      for (let k = 0; k < pts.length; k += 1) {
        const i = pts[k];
        const p2 = img[i - W];
        const p3 = img[i - W + 1];
        const p4 = img[i + 1];
        const p5 = img[i + W + 1];
        const p6 = img[i + W];
        const p7 = img[i + W - 1];
        const p8 = img[i - 1];
        const p9 = img[i - W - 1];
        const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
        if (B < 2 || B > 6) continue;
        const A =
          (p2 === 0 && p3 === 1 ? 1 : 0) +
          (p3 === 0 && p4 === 1 ? 1 : 0) +
          (p4 === 0 && p5 === 1 ? 1 : 0) +
          (p5 === 0 && p6 === 1 ? 1 : 0) +
          (p6 === 0 && p7 === 1 ? 1 : 0) +
          (p7 === 0 && p8 === 1 ? 1 : 0) +
          (p8 === 0 && p9 === 1 ? 1 : 0) +
          (p9 === 0 && p2 === 1 ? 1 : 0);
        if (A !== 1) continue;
        if (pass === 0) {
          if (p2 * p4 * p6 !== 0 || p4 * p6 * p8 !== 0) continue;
        } else if (p2 * p4 * p8 !== 0 || p2 * p6 * p8 !== 0) {
          continue;
        }
        del.push(i);
      }
      for (let k = 0; k < del.length; k += 1) img[del[k]] = 0;
      if (del.length) {
        changed = true;
        pts = pts.filter((i) => img[i]);
      }
    }
  }
  return img;
}

export function StitchedWordmark({ className = '', text }: StitchedWordmarkProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const stageEl = stage;
    const canvasEl = canvas;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;
    const context = ctx;

    let cancelled = false;
    let raf = 0;
    let observer: ResizeObserver | null = null;
    let themeObserver: MutationObserver | null = null;

    const layer = document.createElement('canvas');
    const lctx = layer.getContext('2d');
    if (!lctx) return;
    const layerContext = lctx;

    let palette = readPalette(stageEl);
    let fallbackHidden = false;
    const fallbackEl = stageEl.querySelector<HTMLElement>('.stitched-wordmark-fallback');
    let plan: Plan | null = null;
    let S = 1;
    let sizeKey = '';
    let clock = 0;
    let last = performance.now();

    const sheenCv = document.createElement('canvas');
    const sctx = sheenCv.getContext('2d');
    if (!sctx) return;
    const sheenContext = sctx;

    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
    const mix = (x: number) => 0.6 * x + 0.4 * (0.5 - 0.5 * Math.cos(Math.PI * x));
    const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);

    function drawStitches(
      target: CanvasRenderingContext2D,
      p: number,
      tx: number,
      ty: number,
      sc: number,
      theme: Palette,
    ): void {
      if (!plan || !plan.N) return;
      target.setTransform(sc, 0, 0, sc, tx, ty);
      const { N, ax, ay, bx, by, s, shade } = plan;
      const P = p * (plan.T + CFG.front + CFG.glow + 1);
      let lo = 0;
      let hi = N;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (s[mid] < P) lo = mid + 1;
        else hi = mid;
      }
      const shadow = new Path2D();
      const edge = new Path2D();
      const light = new Path2D();
      const holes = new Path2D();
      const body: Path2D[] = [];
      for (let i = 0; i < 12; i += 1) body.push(new Path2D());
      for (let i = 0; i < lo; i += 1) {
        const f = clamp01((P - s[i]) / CFG.front);
        const e = f < 1 ? 1 - (1 - f) * (1 - f) : 1;
        const x1 = ax[i] + (bx[i] - ax[i]) * e;
        const y1 = ay[i] + (by[i] - ay[i]) * e;
        const fr = clamp01(1 - (P - s[i] - CFG.front) / CFG.glow);
        const path = body[shade[i] * 4 + Math.round(fr * 3)];
        for (const t of [shadow, edge, light, path]) {
          t.moveTo(ax[i], ay[i]);
          t.lineTo(x1, y1);
        }
        if (f > 0) {
          holes.moveTo(ax[i] + 1.15, ay[i]);
          holes.arc(ax[i], ay[i], 1.15, 0, TAU);
        }
        if (f >= 1) {
          holes.moveTo(bx[i] + 1.15, by[i]);
          holes.arc(bx[i], by[i], 1.15, 0, TAU);
        }
      }
      target.lineCap = 'round';
      target.lineJoin = 'round';
      target.fillStyle = theme.hole;
      target.fill(holes);
      target.save();
      target.translate(0.9, 1.3);
      target.strokeStyle = theme.shadow;
      target.lineWidth = CFG.thread + 0.6;
      target.stroke(shadow);
      target.restore();
      target.strokeStyle = theme.edge;
      target.lineWidth = CFG.thread + 0.5;
      target.stroke(edge);
      target.lineWidth = CFG.thread - 0.1;
      for (let i = 0; i < 12; i += 1) {
        target.strokeStyle = theme.colors[i];
        target.stroke(body[i]);
      }
      target.save();
      target.translate(-0.35, -0.45);
      target.strokeStyle = theme.light;
      target.lineWidth = 0.8;
      target.stroke(light);
      target.restore();
      target.setTransform(1, 0, 0, 1, 0, 0);
    }

    const stitchSeconds = () =>
      plan ? Math.min(18, Math.max(7, plan.T / 220)) / CFG.speed : 1;
    const sheenSeconds = 2.2 / CFG.speed;
    const totalLen = () => stitchSeconds() + sheenSeconds;

    const camAt = (tau: number): [number, number] => {
      if (!plan) return [0, 0];
      const c = plan.cam;
      const k = Math.min(Math.max(tau / c.D, 0), c.n - 1);
      const i = Math.floor(k);
      const j = Math.min(i + 1, c.n - 1);
      const u = k - i;
      return [c.x[i] + (c.x[j] - c.x[i]) * u, c.y[i] + (c.y[j] - c.y[i]) * u];
    };

    function render(current: number): void {
      if (!plan) return;
      if (!fallbackHidden) {
        fallbackHidden = true;
        if (fallbackEl) fallbackEl.style.opacity = '0';
      }
      const fwd = stitchSeconds();
      const sheen = sheenSeconds;
      const end = fwd + sheen;
      const t = Math.min(Math.max(current, 0), end);
      let under = 0;
      let p = 0;
      let tau = 0;
      let out = 0;
      let sh = -1;
      if (t < fwd) {
        p = mix(t / fwd);
        tau = Math.min(plan.T, Math.max(0, p * (plan.T + CFG.front + CFG.glow + 1) - 10));
        out = ease(Math.min(1, Math.max(0, (p - 0.84) / 0.16)));
      } else {
        under = 1;
        tau = plan.T;
        out = 1;
        sh = (t - fwd) / sheen;
      }
      const [nx, ny] = camAt(tau);
      const cx = lerp(nx, plan.W / 2, out);
      const cy = lerp(ny, plan.H / 2, out);
      const w = canvasEl.width;
      const h = canvasEl.height;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, w, h);
      const z = w / lerp(CFG.viewW, CFG.fullW, out);
      const tx = w / 2 - z * cx;
      const ty = h / 2 - z * cy;
      if (under > 0) {
        const r = z / S;
        context.drawImage(layer, tx, ty, layer.width * r, layer.height * r);
      }
      if (p > 0) drawStitches(context, p, tx, ty, z, palette);
      if (sh >= 0 && sh < 1) {
        if (sheenCv.width !== w || sheenCv.height !== h) {
          sheenCv.width = w;
          sheenCv.height = h;
        }
        sheenContext.setTransform(1, 0, 0, 1, 0, 0);
        sheenContext.globalCompositeOperation = 'source-over';
        sheenContext.clearRect(0, 0, w, h);
        const r = z / S;
        sheenContext.drawImage(layer, tx, ty, layer.width * r, layer.height * r);
        sheenContext.globalCompositeOperation = 'source-in';
        const band = w * 0.2;
        const slant = h * 0.5;
        const x0 = lerp(-band - slant, w + slant, ease(sh));
        const g = sheenContext.createLinearGradient(x0, 0, x0 + band, 0);
        g.addColorStop(0, palette.sheenSoft);
        g.addColorStop(0.5, palette.sheen);
        g.addColorStop(1, palette.sheenSoft);
        sheenContext.fillStyle = g;
        sheenContext.beginPath();
        sheenContext.moveTo(x0 + slant, 0);
        sheenContext.lineTo(x0 + band + slant, 0);
        sheenContext.lineTo(x0 + band, h);
        sheenContext.lineTo(x0, h);
        sheenContext.closePath();
        sheenContext.fill();
        context.save();
        context.globalCompositeOperation = 'lighter';
        context.drawImage(sheenCv, 0, 0);
        context.restore();
      }
    }

    function setLayout(): void {
      if (!plan) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(2, Math.round(rect.width * dpr));
      const h = Math.max(2, Math.round(w * CFG.viewH / CFG.viewW));
      const key = `${w}x${h}`;
      if (key !== sizeKey) {
        sizeKey = key;
        canvasEl.width = w;
        canvasEl.height = h;
        S = w / CFG.viewW;
        layer.width = Math.ceil(plan.W * S);
        layer.height = Math.ceil(plan.H * S);
        layerContext.clearRect(0, 0, layer.width, layer.height);
        drawStitches(layerContext, 1, 0, 0, S, palette);
      }
    }

    function frame(now: number): void {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      render(clock);
      if (clock >= totalLen()) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    async function start(): Promise<void> {
      const fallback = stageEl.querySelector<HTMLElement>('.stitched-wordmark-fallback');
      const fontFamily =
        (fallback ? getComputedStyle(fallback).fontFamily : '') ||
        getComputedStyle(document.documentElement).getPropertyValue('--font-alex-brush').trim() ||
        '"Alex Brush", cursive';

      try {
        await Promise.race([
          document.fonts.load(`220px ${fontFamily}`, text),
          wait(4000),
        ]);
        await Promise.race([document.fonts.ready, wait(1000)]);
      } catch {
        /* fall back to whatever font the canvas can use */
      }

      if (cancelled) return;

      plan = buildPlan(text, fontFamily);
      stageEl.style.aspectRatio = `${CFG.viewW} / ${CFG.viewH}`;
      clock = reduced ? totalLen() : 0;
      last = performance.now();
      setLayout();
      if (reduced) {
        render(clock);
      } else {
        raf = requestAnimationFrame(frame);
      }
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => {
          setLayout();
          if (!raf) render(clock);
        });
        observer.observe(stageEl);
      }
    }

    if (typeof MutationObserver !== 'undefined') {
      themeObserver = new MutationObserver(() => {
        palette = readPalette(stageEl);
        if (!plan) return;
        layerContext.clearRect(0, 0, layer.width, layer.height);
        drawStitches(layerContext, 1, 0, 0, S, palette);
        if (!raf) render(clock);
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'style'],
      });
    }

    void start().catch((error) => {
      console.error('[stitched-wordmark] unable to start', error);
    });

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      themeObserver?.disconnect();
    };
  }, [text]);

  return (
    <div
      aria-hidden="true"
      className={`stitched-wordmark relative mx-auto w-full max-w-[1240px] pointer-events-none ${className}`.trim()}
      ref={stageRef}
      style={{ aspectRatio: `${CFG.viewW} / ${CFG.viewH}` }}
    >
      <span
        className="stitched-wordmark-fallback absolute inset-0 z-0 grid place-items-center overflow-hidden whitespace-nowrap font-script text-[clamp(2.4rem,8.5vw,7rem)] font-normal leading-[0.8] tracking-[-0.01em] text-primary-strong"
        style={{ color: 'var(--hero-thread)', fontSize: 'clamp(2.4rem, 8.5vw, 7rem)' }}
      >
        {text}
      </span>
      <canvas
        className="relative z-10 block h-full w-full"
        ref={canvasRef}
        style={{
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0, #000 4%, #000 96%, transparent 100%), linear-gradient(180deg, transparent 0, #000 20%, #000 80%, transparent 100%)',
          WebkitMaskComposite: 'source-in',
          maskImage:
            'linear-gradient(90deg, transparent 0, #000 4%, #000 96%, transparent 100%), linear-gradient(180deg, transparent 0, #000 20%, #000 80%, transparent 100%)',
          maskComposite: 'intersect',
        }}
      />
    </div>
  );
}

function buildPlan(text: string, FAM: string): Plan {
  if (!text.includes(' ') || !text.includes('e')) {
    throw new Error('The stitched wordmark needs a space and a lowercase e');
  }
  const W = 1200;
  const pad = 70;
  const lines = [text];
  const sc = document.createElement('canvas').getContext('2d');
  if (!sc) throw new Error('Canvas 2D is not available');

  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a));
  sc.font = `200px ${FAM}`;
  const pm = sc.measureText(longest);
  const fs = (200 * 1080) / (pm.actualBoundingBoxLeft + pm.actualBoundingBoxRight);
  sc.font = `${fs}px ${FAM}`;
  const ms = lines.map((t) => {
    const m = sc.measureText(t);
    return {
      l: m.actualBoundingBoxLeft,
      r: m.actualBoundingBoxRight,
      a: m.actualBoundingBoxAscent,
      d: m.actualBoundingBoxDescent,
    };
  });
  const pitch = fs * 0.88;
  let top = Infinity;
  let bottom = -Infinity;
  ms.forEach((m, i) => {
    top = Math.min(top, i * pitch - m.a);
    bottom = Math.max(bottom, i * pitch + m.d);
  });
  const H = Math.ceil(bottom - top + 2 * pad);
  const base = ms.map((m, i) => i * pitch + pad - top);

  const W2 = W * 2;
  const H2 = H * 2;
  const mc = document.createElement('canvas');
  mc.width = W2;
  mc.height = H2;
  const mx = mc.getContext('2d', { willReadFrequently: true });
  if (!mx) throw new Error('Canvas 2D is not available');
  mx.scale(2, 2);
  mx.font = `${fs}px ${FAM}`;
  mx.fillStyle = '#000';
  mx.textBaseline = 'alphabetic';
  lines.forEach((t, i) => mx.fillText(t, W / 2 + (ms[i].l - ms[i].r) / 2, base[i]));
  const px = mx.getImageData(0, 0, W2, H2).data;
  const in2 = new Uint8Array(W2 * H2);
  for (let i = 0; i < in2.length; i += 1) in2[i] = px[i * 4 + 3] > 100 ? 1 : 0;

  const m1 = new Uint8Array(W * H);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = 2 * y * W2 + 2 * x;
      m1[y * W + x] =
        in2[i] + in2[i + 1] + in2[i + W2] + in2[i + W2 + 1] >= 2 ? 1 : 0;
    }
  }
  const sk = thinMask(m1, W, H);
  const OFF = [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1];
  const skNbrs = (i: number): number[] => {
    const out: number[] = [];
    for (const o of OFF) if (sk[i + o]) out.push(i + o);
    return out;
  };
  const cheb = (p: number, q: number): number =>
    Math.max(Math.abs((p % W) - (q % W)), Math.abs(((p / W) | 0) - ((q / W) | 0)));
  const isEnd = (i: number): boolean => {
    const n = skNbrs(i);
    return n.length === 1 || (n.length === 2 && cheb(n[0], n[1]) <= 1);
  };

  const letterCuts: number[] = [];
  const eBoxes: Array<{ x0: number; x1: number }> = [];
  {
    const t = lines[0];
    const ox = W / 2 + (ms[0].l - ms[0].r) / 2;
    const chars: Array<{ j: number; a0: number; a1: number }> = [];
    for (let j = 0; j < t.length; j += 1) {
      if (t[j] === ' ') continue;
      chars.push({
        j,
        a0: ox + sc.measureText(t.slice(0, j)).width,
        a1: ox + sc.measureText(t.slice(0, j + 1)).width,
      });
    }
    chars.forEach((c) => {
      if (t[c.j] === 'e') eBoxes.push({ x0: Math.floor(c.a0) - 3, x1: Math.round(c.a1) });
    });
    chars.forEach((c, k) => {
      const nxt = chars[k + 1];
      if (!nxt) {
        letterCuts.push(W);
        return;
      }
      if (nxt.j !== c.j + 1) {
        letterCuts.push(Math.round((c.a1 + nxt.a0) / 2));
        return;
      }
      const target = Math.round(c.a1);
      const win = Math.round(fs * 0.14);
      let best = Infinity;
      let bx = target;
      for (let x = Math.max(1, target - win); x <= Math.min(W - 2, target + win); x += 1) {
        let n = 0;
        for (let y = 0; y < H; y += 1) n += m1[y * W + x];
        n += Math.abs(x - target) * 0.02;
        if (n < best) {
          best = n;
          bx = x;
        }
      }
      letterCuts.push(bx);
    });
  }
  const nFirst = lines[0].indexOf(' ');
  if (nFirst < 0) throw new Error('The stitched wordmark needs a space');
  const letterAtX = new Int16Array(W);
  for (let x = 0; x < W; x += 1) {
    let id = letterCuts.length - 1;
    for (let k = 0; k < letterCuts.length; k += 1) {
      if (x < letterCuts[k]) {
        id = k;
        break;
      }
    }
    letterAtX[x] = id < nFirst ? 0 : id === nFirst ? 1 : 2;
  }
  const nLet = 2 * eBoxes.length + 2;
  const stOf = new Uint8Array(W * H);
  const forceStart = new Int32Array(nLet).fill(-1);
  const eTop = Math.round(base[0] - 0.4 * fs);
  for (let i = 0; i < sk.length; i += 1) {
    if (!sk[i]) continue;
    const x = i % W;
    const y = (i / W) | 0;
    let id = -1;
    for (let b = 0; b < eBoxes.length; b += 1) {
      if (x >= eBoxes[b].x0 && x <= eBoxes[b].x1 && y >= eTop) {
        id = 2 + 2 * b;
        break;
      }
    }
    if (id < 0) {
      const g = letterAtX[x];
      if (g < 2) id = g;
      else {
        let k = 0;
        for (const b of eBoxes) if (b.x0 <= x) k += 1;
        id = 2 * k + 1;
      }
    }
    stOf[i] = id;
  }
  eBoxes.forEach((b, bi) => {
    const id = 2 + 2 * bi;
    const yBar = Math.round(base[0] - 0.135 * fs);
    let best = -1;
    let bestRun = 0;
    for (let y = yBar - 1; y <= yBar + 1; y += 1) {
      let run = 0;
      for (let x = b.x0; x <= b.x1 + 1; x += 1) {
        const i = y * W + x;
        if (x <= b.x1 && sk[i] && stOf[i] === id) {
          run += 1;
          if (run > bestRun) {
            bestRun = run;
            best = i - run + 1;
          }
        } else {
          run = 0;
        }
      }
    }
    forceStart[id] = bestRun >= 6 ? best : -1;
  });
  const lineBand: Array<[number, number]> = [[0, H]];

  const compOf = new Int32Array(W * H).fill(-1);
  const comps: Array<{ pix: number[]; minX: number; band: number }> = [];
  for (let i = 0; i < sk.length; i += 1) {
    if (!sk[i] || compOf[i] >= 0) continue;
    const id = comps.length;
    const pix = [i];
    compOf[i] = id;
    for (let q = 0; q < pix.length; q += 1) {
      for (const o of OFF) {
        const n = pix[q] + o;
        if (sk[n] && compOf[n] < 0) {
          compOf[n] = id;
          pix.push(n);
        }
      }
    }
    let minX = Infinity;
    let sumY = 0;
    for (const p of pix) {
      minX = Math.min(minX, p % W);
      sumY += (p / W) | 0;
    }
    const cy = sumY / pix.length;
    comps.push({ pix, minX, band: lineBand.length > 1 && cy >= lineBand[0][1] ? 1 : 0 });
  }
  comps.sort((p, q) => p.band - q.band || p.minX - q.minX);

  const visited = new Uint8Array(W * H);
  const ptime = new Float64Array(W * H).fill(-1);
  const bfsStamp = new Int32Array(W * H);
  const bfsPar = new Int32Array(W * H);
  const bfsLen = new Float32Array(W * H);
  let stamp = 0;
  let time = 0;
  let lastPos = -1;
  let rem = new Int32Array(nLet);
  let AL = 0;
  const mark = (q: number) => {
    visited[q] = 1;
    ptime[q] = time;
    rem[stOf[q]] -= 1;
  };
  const trk: number[] = [];
  const visit = (q: number, prev: number) => {
    trk.push(time, q % W, (q / W) | 0);
    mark(q);
    if (prev >= 0) {
      for (const o of OFF) {
        const n = q + o;
        if (sk[n] && !visited[n] && cheb(n, prev) <= 1) mark(n);
      }
    }
  };
  const nearestUnvisited = (from: number): number => {
    stamp += 1;
    const queue = [from];
    bfsStamp[from] = stamp;
    bfsPar[from] = -1;
    bfsLen[from] = 0;
    for (let h = 0; h < queue.length; h += 1) {
      const c = queue[h];
      if (c !== from && !visited[c] && stOf[c] === AL) return c;
      for (const o of OFF) {
        const n = c + o;
        if (!sk[n] || bfsStamp[n] === stamp) continue;
        bfsStamp[n] = stamp;
        bfsPar[n] = c;
        bfsLen[n] = bfsLen[c] + (o === -W || o === W || o === 1 || o === -1 ? 1 : 1.4142);
        queue.push(n);
      }
    }
    return -1;
  };

  for (const comp of comps) {
    if (visited[comp.pix[0]]) continue;
    rem = new Int32Array(nLet);
    for (const p of comp.pix) rem[stOf[p]] += 1;
    AL = 0;
    while (AL < nLet && rem[AL] <= 0) AL += 1;
    let start = -1;
    let bestScore = Infinity;
    const win = fs * 0.5;
    const consider = (i: number) => {
      const x = i % W;
      const y = (i / W) | 0;
      if (stOf[i] !== AL || x - comp.minX > win) return;
      const score = y + 0.6 * (x - comp.minX);
      if (score < bestScore) {
        bestScore = score;
        start = i;
      }
    };
    for (const i of comp.pix) if (isEnd(i)) consider(i);
    if (start < 0) for (const i of comp.pix) consider(i);
    if (start < 0) start = comp.pix.find((p) => stOf[p] === AL) ?? comp.pix[0];
    let prevAL = AL;
    const forcedHere = forceStart[AL] >= 0 && comp.pix.includes(forceStart[AL]);
    if (forcedHere) start = forceStart[AL];
    if (lastPos >= 0) {
      time += 8 + 0.25 * Math.hypot((start % W) - (lastPos % W), ((start / W) | 0) - ((lastPos / W) | 0));
    }
    let cur = start;
    visit(cur, -1);
    const ring: number[] = [cur];
    let hx = forcedHere ? 1 : 0.6;
    let hy = forcedHere ? 0 : 0.8;
    for (;;) {
      while (AL < nLet && rem[AL] <= 0) AL += 1;
      if (AL >= nLet) break;
      if (AL !== prevAL) {
        prevAL = AL;
        const f0 = forceStart[AL];
        if (f0 >= 0 && !visited[f0] && f0 !== cur) {
          time += 8 + 0.25 * Math.hypot((f0 % W) - (cur % W), ((f0 / W) | 0) - ((cur / W) | 0));
          visit(f0, -1);
          ring.length = 0;
          ring.push(f0);
          cur = f0;
          hx = 1;
          hy = 0;
          continue;
        }
      }
      const cx = cur % W;
      const cy = (cur / W) | 0;
      let best = -1;
      let bs = -Infinity;
      let bstep = 1;
      for (const o of OFF) {
        const n = cur + o;
        if (!sk[n] || visited[n] || stOf[n] !== AL) continue;
        const ddx = (n % W) - cx;
        const ddy = ((n / W) | 0) - cy;
        const len = Math.hypot(ddx, ddy);
        const score = (ddx * hx + ddy * hy) / len + (0.12 * ddx) / len;
        if (score > bs) {
          bs = score;
          best = n;
          bstep = len;
        }
      }
      if (best >= 0) {
        time += bstep;
        visit(best, cur);
        ring.push(best);
        const old = ring[Math.max(0, ring.length - 9)];
        const ox = (best % W) - (old % W);
        const oy = ((best / W) | 0) - ((old / W) | 0);
        const ol = Math.hypot(ox, oy);
        if (ol > 0) {
          hx = ox / ol;
          hy = oy / ol;
        }
        cur = best;
        continue;
      }
      const target = nearestUnvisited(cur);
      if (target < 0) break;
      if (rem[AL] <= 6 && bfsLen[target] > 20) {
        for (let q = 0; q < sk.length; q += 1) {
          if (sk[q] && !visited[q] && stOf[q] === AL) {
            visited[q] = 1;
            rem[AL] -= 1;
          }
        }
        continue;
      }
      time += Math.max(2, bfsLen[target] * 0.3);
      const par = bfsPar[target];
      const px0 = par >= 0 ? par : cur;
      const jx = (target % W) - (px0 % W);
      const jy = ((target / W) | 0) - ((px0 / W) | 0);
      const jl = Math.hypot(jx, jy);
      if (jl > 0) {
        hx = jx / jl;
        hy = jy / jl;
      }
      visit(target, -1);
      ring.length = 0;
      ring.push(target);
      cur = target;
    }
    lastPos = cur;
  }
  const T = time;

  const CD = 4;
  const CN = Math.ceil(T / CD) + 1;
  let camX: Float32Array<ArrayBufferLike> = new Float32Array(CN);
  let camY: Float32Array<ArrayBufferLike> = new Float32Array(CN);
  {
    const m = trk.length / 3;
    let j = 0;
    for (let k = 0; k < CN; k += 1) {
      const tt = k * CD;
      while (j < m - 2 && trk[(j + 1) * 3] < tt) j += 1;
      const a = j * 3;
      const b = Math.min(j + 1, m - 1) * 3;
      const span = trk[b] - trk[a];
      const u = span > 0 ? Math.min(1, Math.max(0, (tt - trk[a]) / span)) : 0;
      camX[k] = trk[a + 1] + (trk[b + 1] - trk[a + 1]) * u;
      camY[k] = trk[a + 2] + (trk[b + 2] - trk[a + 2]) * u;
    }
    const blur = (arr: Float32Array, r: number): Float32Array => {
      const out = new Float32Array(arr.length);
      for (let i = 0; i < arr.length; i += 1) {
        let sum = 0;
        let n = 0;
        for (let d = -r; d <= r; d += 1) {
          const q = Math.min(arr.length - 1, Math.max(0, i + d));
          sum += arr[q];
          n += 1;
        }
        out[i] = sum / n;
      }
      return out;
    };
    for (let pass = 0; pass < 3; pass += 1) {
      camX = blur(camX, 8);
      camY = blur(camY, 8);
    }
  }

  const cost = new Float64Array(W * H).fill(Infinity);
  const tm = new Float64Array(W * H).fill(Infinity);
  const heap = new Heap();
  for (let i = 0; i < sk.length; i += 1) {
    if (sk[i] && ptime[i] >= 0) {
      cost[i] = 0;
      tm[i] = ptime[i];
      heap.push(0, i);
    }
  }
  while (heap.size()) {
    const idx = heap.pop();
    const d = heap.lastKey;
    if (d > cost[idx]) continue;
    for (const o of OFF) {
      const ni = idx + o;
      if (!m1[ni]) continue;
      const nd = d + (o === 1 || o === -1 || o === W || o === -W ? 1 : 1.4142);
      if (nd < cost[ni]) {
        cost[ni] = nd;
        tm[ni] = tm[idx];
        heap.push(nd, ni);
      }
    }
  }

  const dx = Math.cos(CFG.angle);
  const dy = Math.sin(CFG.angle);
  const nx = -dy;
  const ny = dx;
  const corners: Array<[number, number]> = [[0, 0], [W, 0], [0, H], [W, H]];
  let vmin = Infinity;
  let vmax = -Infinity;
  let umin = Infinity;
  let umax = -Infinity;
  corners.forEach(([cx, cy]) => {
    const v = cx * nx + cy * ny;
    const u = cx * dx + cy * dy;
    vmin = Math.min(vmin, v);
    vmax = Math.max(vmax, v);
    umin = Math.min(umin, u);
    umax = Math.max(umax, u);
  });
  const A: Stitch[] = [];
  const inside = (x: number, y: number): boolean => {
    const ix = Math.floor(x * 2);
    const iy = Math.floor(y * 2);
    return ix >= 0 && iy >= 0 && ix < W2 && iy < H2 && in2[iy * W2 + ix] === 1;
  };
  const distAt = (x: number, y: number): number => {
    const cx = Math.round(x);
    const cy = Math.round(y);
    let best = Infinity;
    for (let r = 0; r <= 4 && best === Infinity; r += 1) {
      for (let oy = -r; oy <= r; oy += 1) {
        for (let ox = -r; ox <= r; ox += 1) {
          const xx = cx + ox;
          const yy = cy + oy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const d = tm[yy * W + xx];
          if (d < best) best = d;
        }
      }
    }
    return best;
  };
  let row = 0;
  for (let v = vmin; v <= vmax; v += CFG.spacing, row += 1) {
    const phase = ((row * 0.382) % 1) * CFG.stitch;
    const segs: Array<[number, number]> = [];
    let open: number | null = null;
    for (let u = umin; u <= umax; u += 0.5) {
      const on = inside(nx * v + dx * u, ny * v + dy * u);
      if (on && open === null) open = u;
      else if (!on && open !== null) {
        segs.push([open, u]);
        open = null;
      }
    }
    if (open !== null) segs.push([open, umax]);
    for (const [a, b] of segs) {
      if (b - a < 1.2) continue;
      const cuts = [a];
      let c = Math.ceil((a - phase) / CFG.stitch) * CFG.stitch + phase;
      for (; c < b; c += CFG.stitch) {
        if (c - cuts[cuts.length - 1] >= CFG.minPiece && b - c >= CFG.minPiece) cuts.push(c);
      }
      cuts.push(b);
      for (let j = 0; j < cuts.length - 1; j += 1) {
        let u0 = cuts[j];
        let u1 = cuts[j + 1];
        if (u1 - u0 > 2 * CFG.inset + 1) {
          u0 += CFG.inset;
          u1 -= CFG.inset;
        }
        let ax = nx * v + dx * u0;
        let ay = ny * v + dy * u0;
        let bx = nx * v + dx * u1;
        let by = ny * v + dy * u1;
        if (row & 1) {
          [ax, bx] = [bx, ax];
          [ay, by] = [by, ay];
        }
        const d = distAt((ax + bx) / 2, (ay + by) / 2);
        if (d === Infinity) continue;
        const id = A.length;
        A.push({
          ax,
          ay,
          bx,
          by,
          s: d + rnd(id) * CFG.jitter,
          shade: Math.floor(rnd(id + 9001) * 3),
        });
      }
    }
  }
  A.sort((p, q) => p.s - q.s);
  const N = A.length;
  const result: Plan = {
    W,
    H,
    N,
    T: N ? A[N - 1].s : 1,
    cam: { D: CD, n: CN, x: camX, y: camY },
    ax: new Float32Array(N),
    ay: new Float32Array(N),
    bx: new Float32Array(N),
    by: new Float32Array(N),
    s: new Float32Array(N),
    shade: new Uint8Array(N),
  };
  A.forEach((o, i) => {
    result.ax[i] = o.ax;
    result.ay[i] = o.ay;
    result.bx[i] = o.bx;
    result.by[i] = o.by;
    result.s[i] = o.s;
    result.shade[i] = o.shade;
  });
  return result;
}

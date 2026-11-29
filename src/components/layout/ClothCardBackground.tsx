'use client';

/** Module for cloth card background (components/layout/ClothCardBackground.tsx). */

import { useEffect, useRef } from 'react';

const TILE = 240;

const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * readColor.
 * @param styles - The styles parameter.
 * @param name - The name parameter.
 * @param fallback - The fallback parameter.
 */
function readColor(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  return styles.getPropertyValue(name).trim() || fallback;
}

/**
 * paintCloth.
 * @param canvas - The canvas parameter.
 * @param ctx - The ctx parameter.
 */
function paintCloth(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): void {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(2, Math.round(rect.width * dpr));
  const h = Math.max(2, Math.round(rect.height * dpr));

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const styles = getComputedStyle(canvas);
  const cloth = readColor(styles, '--hero-cloth', '#2a0d1a');
  const weave = readColor(styles, '--hero-cloth-weave', 'rgba(255, 214, 226, 0.05)');
  const shade = readColor(styles, '--hero-cloth-shade', 'rgba(12, 0, 6, 0.18)');
  const line = readColor(styles, '--hero-cloth-line', 'rgba(255, 214, 226, 0.05)');

  const tile = document.createElement('canvas');
  const px = Math.ceil(TILE * dpr);
  tile.width = px;
  tile.height = px;
  const tileCtx = tile.getContext('2d');
  if (!tileCtx) return;

  tileCtx.setTransform(px / TILE, 0, 0, px / TILE, 0, 0);
  tileCtx.fillStyle = cloth;
  tileCtx.fillRect(0, 0, TILE, TILE);

  const cell = 2.4;
  for (let j = 0; j * cell < TILE - 0.01; j += 1) {
    for (let i = 0; i * cell < TILE - 0.01; i += 1) {
      const r = rnd(i * 7919 + j * 104729);
      tileCtx.globalAlpha = 0.65 + r * 0.35;
      tileCtx.fillStyle = weave;
      if ((i + j) & 1) {
        tileCtx.fillRect(i * cell, j * cell + 0.25, cell * 0.95, cell * 0.5);
      } else {
        tileCtx.fillRect(i * cell + 0.25, j * cell, cell * 0.5, cell * 0.95);
      }
      tileCtx.globalAlpha = 1;
      tileCtx.fillStyle = shade;
      tileCtx.fillRect(i * cell + cell * 0.55, j * cell + cell * 0.55, cell * 0.45, cell * 0.45);
    }
  }

  tileCtx.strokeStyle = line;
  tileCtx.lineWidth = 1;
  for (let k = 0; k < 40; k += 1) {
    const horizontal = rnd(k * 31 + 3) > 0.5;
    const len = 18 + rnd(k * 11 + 1) * 60;
    const x = rnd(k * 17 + 5) * (TILE - len - 2) + 1;
    const y = rnd(k * 13 + 7) * (TILE - len - 2) + 1;
    tileCtx.beginPath();
    tileCtx.moveTo(x, y);
    tileCtx.lineTo(horizontal ? x + len : x, horizontal ? y : y + len);
    tileCtx.stroke();
  }

  const pattern = ctx.createPattern(tile, 'repeat');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = pattern ?? cloth;
  ctx.fillRect(0, 0, w, h);
}

/** Animated canvas background that renders a subtle woven-cloth texture behind cards. */
export function ClothCardBackground({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    const draw = () => {
      if (!cancelled) paintCloth(canvas, ctx);
    };

    draw();

    const resizeObserver =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(draw);
    resizeObserver?.observe(canvas);

    const themeObserver =
      typeof MutationObserver === 'undefined' ? null : new MutationObserver(draw);
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'style'],
    });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 block h-full w-full ${className}`.trim()}
    />
  );
}

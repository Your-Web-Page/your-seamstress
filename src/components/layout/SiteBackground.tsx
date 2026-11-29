'use client';

/** Module for site background (components/layout/SiteBackground.tsx). */

import { useEffect, useRef } from 'react';

/** Particle interface. */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  length: number;
  colorType: 'primary' | 'signal' | 'ink';
  baseAlpha: number;
}

/** Ambient canvas background rendering subtle drifting stitch particles across the viewport. */
export function SiteBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDarkMode = () => document.documentElement.classList.contains('dark');

    const maxParticles = width < 768 ? 18 : 40;
    const particleCount = Math.min(Math.floor((width * height) / 35000), maxParticles);
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const typeRand = Math.random();
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        angle: Math.random() * Math.PI,
        length: Math.random() * 4 + 3.5,
        colorType: typeRand < 0.35 ? 'primary' : typeRand < 0.7 ? 'signal' : 'ink',
        baseAlpha: Math.random() * 0.25 + 0.25,
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let mouseX = -1000;
    let mouseY = -1000;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      scrollVelocity = (currentScrollY - lastScrollY) * 0.12;
      lastScrollY = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    let lastFrame = 0;
    const render = (time: number) => {
      animationFrameId = requestAnimationFrame(render);

      // Cap to ~30fps and stop drawing while the tab is hidden.
      if (document.hidden || time - lastFrame < 33) return;
      lastFrame = time;

      ctx.clearRect(0, 0, width, height);

      const dark = isDarkMode();
      // Fine thread and stitch palette: blush on burgundy, magenta on blush.
      const colors = {
        primary: dark ? 'rgba(252, 230, 239, ' : 'rgba(177, 24, 82, ',
        signal: dark ? 'rgba(243, 191, 211, ' : 'rgba(138, 18, 64, ',
        ink: dark ? 'rgba(252, 230, 239, ' : 'rgba(177, 24, 82, ',
        line: dark ? 'rgba(231, 182, 201, ' : 'rgba(177, 24, 82, ',
      };

      scrollVelocity *= 0.92;

      ctx.lineCap = 'round';
      const len = particles.length;
      for (let i = 0; i < len; i++) {
        const p = particles[i];

        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy - scrollVelocity * 0.35;

          const dx = p.x - mouseX;
          const dy = p.y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150 && dist > 0) {
            const force = (150 - dist) / 150;
            p.x += (dx / dist) * force * 1.2;
            p.y += (dy / dist) * force * 1.2;
          }

          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
        }

        const alphaScale = dark ? 0.8 : 0.45;
        const stitchX = Math.cos(p.angle) * p.length * 0.5;
        const stitchY = Math.sin(p.angle) * p.length * 0.5;
        ctx.strokeStyle = `${colors[p.colorType]}${p.baseAlpha * alphaScale})`;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(p.x - stitchX, p.y - stitchY);
        ctx.lineTo(p.x + stitchX, p.y + stitchY);
        ctx.stroke();

        for (let j = i + 1; j < len; j++) {
          const p2 = particles[j];
          const distSq = (p.x - p2.x) ** 2 + (p.y - p2.y) ** 2;
          const maxDist = 120;
          if (distSq < maxDist * maxDist) {
            const lineAlpha = (1 - Math.sqrt(distSq) / maxDist) * (dark ? 0.12 : 0.08);
            ctx.strokeStyle = `${colors.line}${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
    };

    // The stitched constellation is decoration. Start it on the first real
    // activity so its frames never compete with hydration, LCP or a
    // performance trace of the initial page load.
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('scroll', start);
      window.removeEventListener('wheel', start);
      animationFrameId = requestAnimationFrame(render);
    };

    window.addEventListener('pointerdown', start, { passive: true });
    window.addEventListener('keydown', start);
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('scroll', start, { passive: true });
    window.addEventListener('wheel', start, { passive: true });

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('scroll', start);
      window.removeEventListener('wheel', start);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 0. Clean Base layer */}
      <div className="absolute inset-0 bg-background" />

      {/* ── LIGHT MODE: Magenta warmth on pale pink ── */}
      <div
        className="ambient-1 absolute -right-24 -top-32 h-[550px] w-[550px] rounded-full opacity-30 blur-[110px] dark:opacity-0 sm:h-[700px] sm:w-[700px]"
        style={{ background: 'radial-gradient(circle, #f9c9dd 0%, transparent 68%)' }}
      />
      <div
        className="ambient-2 absolute -left-20 top-[40%] h-[450px] w-[450px] rounded-full opacity-[0.14] blur-[100px] dark:opacity-0 sm:h-[600px] sm:w-[600px]"
        style={{ background: 'radial-gradient(circle, #b11852 0%, transparent 65%)' }}
      />

      {/* ── DARK MODE: Blush light and deep wine warmth on burgundy ── */}
      <div
        className="ambient-1 absolute -right-20 -top-24 hidden h-[550px] w-[550px] rounded-full blur-[110px] dark:block dark:opacity-20 sm:h-[700px] sm:w-[700px]"
        style={{ background: 'radial-gradient(circle, #f9c9dd 0%, transparent 68%)' }}
      />
      <div
        className="ambient-2 absolute -left-20 top-[40%] hidden h-[450px] w-[450px] rounded-full blur-[100px] dark:block dark:opacity-40 sm:h-[600px] sm:w-[600px]"
        style={{ background: 'radial-gradient(circle, #a23b63 0%, transparent 65%)' }}
      />
      <div
        className="ambient-2 absolute -bottom-40 left-[30%] hidden h-[520px] w-[820px] rounded-full blur-[130px] dark:block dark:opacity-20"
        style={{ background: 'radial-gradient(ellipse, #651631 0%, transparent 68%)' }}
      />

      {/* Woven fabric texture */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.055]"
        style={{
          backgroundImage: `
            repeating-linear-gradient(0deg, transparent 0 9px, currentColor 9px 10px),
            repeating-linear-gradient(90deg, transparent 0 9px, currentColor 9px 10px)
          `,
        }}
      />

      {/* Tailor's running stitch grid */}
      <svg
        className="absolute inset-0 h-full w-full text-foreground opacity-[0.09] dark:opacity-[0.11]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="site-running-stitch" width="180" height="180" patternUnits="userSpaceOnUse">
            <path
              d="M0 90h180M90 0v180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="7 9"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#site-running-stitch)" />
      </svg>

      {/* Loose thread paths */}
      <svg
        className="absolute inset-0 h-full w-full text-foreground opacity-[0.05] dark:opacity-[0.075]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-80 690C210 520 430 810 720 650S1150 330 1520 500"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="11 10"
        />
        <path
          d="M-60 210C260 330 430 70 720 190S1160 430 1500 300"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeDasharray="2 11"
        />
        <path
          d="M-120 1010C170 820 410 1090 730 900S1210 610 1560 820"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 15"
        />
        <circle
          cx="1180"
          cy="250"
          r="210"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="1 13"
        />
      </svg>

      {/* Selvage edge: the finished edge of a bolt of cloth. */}
      <div className="absolute inset-y-0 left-0 hidden w-3 border-r border-dashed border-primary/20 lg:block" />

      {/* Interactive thread-and-stitch canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full opacity-80 dark:opacity-90"
      />

      {/* Fine fabric grain */}
      <div
        className="absolute inset-0 opacity-[0.02] mix-blend-overlay dark:opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      <style jsx>{`
        @keyframes ambient-drift-1 {
          0%   { transform: translate(0, 0) scale(1); }
          50%  { transform: translate(40px, 35px) scale(1.06); }
          100% { transform: translate(-30px, 15px) scale(0.96); }
        }
        @keyframes ambient-drift-2 {
          0%   { transform: translate(0, 0) scale(1); }
          50%  { transform: translate(-35px, -30px) scale(1.08); }
          100% { transform: translate(25px, -15px) scale(0.95); }
        }
        .ambient-1 { animation: ambient-drift-1 24s ease-in-out infinite alternate; }
        .ambient-2 { animation: ambient-drift-2 28s ease-in-out infinite alternate; }
        @media (prefers-reduced-motion: reduce) {
          .ambient-1, .ambient-2 { animation: none; }
        }
      `}</style>
    </div>
  );
}

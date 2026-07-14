import { useEffect, useRef } from "react";

/** Brand-green palette, read from the design tokens at runtime (kept on-brand,
 *  not hardcoded): Emerald, Ocean, Forest, Leaf, Moss, Lime, Pistache, Pastel,
 *  Pear, Frost, Snow. */
const CONFETTI_TOKENS = [
  "--color-brand-emerald",
  "--color-brand-ocean",
  "--color-green-forest",
  "--color-green-leaf",
  "--color-green-moss",
  "--color-green-lime",
  "--color-green-pistache",
  "--color-green-pastel",
  "--color-green-pear",
  "--color-green-frost",
  "--color-green-snow",
];

export interface ConfettiProps {
  /** Run length in ms. */
  duration?: number;
  /** Number of pieces. */
  count?: number;
  /** Stacking position of the fixed overlay. Defaults to 1090 — one step
   *  below the Playbooks toast layer (1100), so a centred success card stays
   *  readable through the burst. */
  zIndex?: number;
}

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  tilt: number;
}

/**
 * Celebratory confetti burst — a dependency-free `<canvas>` overlay. Mount it to
 * fire one burst from the page centre (where the success toast sits); it animates
 * for `duration` then clears. Pieces use the brand-green tokens. Decorative
 * (`aria-hidden`) and click-through; skipped entirely under
 * `prefers-reduced-motion`.
 */
export function Confetti({ duration = 1900, count = 150, zIndex = 1090 }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = window.devicePixelRatio || 1;
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const cs = getComputedStyle(document.documentElement);
    const colors = CONFETTI_TOKENS.map((t) => cs.getPropertyValue(t).trim()).filter(Boolean);
    const palette = colors.length ? colors : ["#147D5C"];

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const ox = w / 2;
    const oy = h / 2;
    const pieces: Piece[] = Array.from({ length: count }, () => {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(5, 14);
      return {
        x: ox + rand(-30, 30),
        y: oy + rand(-20, 20),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(3, 7), // bias the burst upward
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.3, 0.3),
        size: rand(6, 13),
        color: palette[Math.floor(Math.random() * palette.length)],
        tilt: rand(0, Math.PI * 2),
      };
    });

    const gravity = 0.24;
    const drag = 0.985;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const fade = elapsed > duration * 0.6 ? Math.max(0, 1 - (elapsed - duration * 0.6) / (duration * 0.4)) : 1;
      ctx.clearRect(0, 0, w, h);
      for (const p of pieces) {
        p.vx *= drag;
        p.vy = p.vy * drag + gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.tilt += 0.12;
        const widthScale = 0.5 + 0.5 * Math.abs(Math.cos(p.tilt)); // flutter
        const pw = p.size * widthScale;
        const ph = p.size;
        const radius = Math.min(pw, ph) * 0.55; // rounded corners
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(-pw / 2, -ph / 2, pw, ph, radius);
        } else {
          ctx.rect(-pw / 2, -ph / 2, pw, ph);
        }
        ctx.fill();
        ctx.restore();
      }
      if (elapsed < duration) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [duration, count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex,
      }}
    />
  );
}

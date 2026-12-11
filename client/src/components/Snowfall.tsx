import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  /** 0.3 far … 1 near: size, speed and brightness follow it. */
  z: number;
  r: number;
  phase: number;
  sway: number;
  /** The nearest, largest flakes are drawn as six-armed crystals. */
  crystal: boolean;
  spin: number;
};

/**
 * Snow for the Winter Edition. Three depths of flakes drifting down with a
 * slow sway; moving the pointer stirs a little wind. The big near flakes are
 * six-armed crystals like the ones printed on the Winter pouches.
 *
 * `fixed` covers the whole viewport (behind nothing, in front of the
 * starfield, never catching clicks); otherwise it fills its positioned parent.
 * It stops while off screen or while the tab is hidden, and for visitors who
 * prefer reduced motion it draws one still frame.
 */
export function Snowfall({
  fixed,
  density = 1,
  className,
}: {
  fixed?: boolean;
  /** 1 = default amount of snow. */
  density?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let t = 0;
    let visible = true;
    let wind = 0;
    let windTarget = 0;
    let lastX: number | null = null;

    const make = (anywhere: boolean): Flake => {
      const z = Math.random() < 0.55 ? 0.35 : Math.random() < 0.7 ? 0.65 : 1;
      const r = (Math.random() * 1.4 + 0.8) * (0.6 + z * 1.1);
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10 - Math.random() * 40,
        z,
        r,
        phase: Math.random() * Math.PI * 2,
        sway: 0.4 + Math.random() * 0.9,
        crystal: z === 1 && r > 2.4 && Math.random() < 0.45,
        spin: (Math.random() - 0.5) * 0.02,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = fixed ? { width: window.innerWidth, height: window.innerHeight } : canvas.getBoundingClientRect();
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(220, (w * h) / 7000) * density);
      flakes = Array.from({ length: count }, () => make(true));
    };

    const crystal = (f: Flake) => {
      const arm = f.r * 2.2;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.phase + t * f.spin);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = Math.max(0.8, f.r * 0.32);
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const cx = Math.cos(a);
        const sy = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cx * arm, sy * arm);
        // two little barbs on each arm
        const bx = cx * arm * 0.55;
        const by = sy * arm * 0.55;
        const b = arm * 0.32;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.7) * b, by + Math.sin(a + 0.7) * b);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.7) * b, by + Math.sin(a - 0.7) * b);
      }
      ctx.stroke();
      ctx.restore();
    };

    const frame = () => {
      t += 1;
      wind += (windTarget - wind) * 0.02;
      windTarget *= 0.985;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        if (!still) {
          f.y += (0.35 + f.z * 0.95) * (0.8 + f.r * 0.08);
          f.x += Math.sin(t * 0.012 * f.sway + f.phase) * 0.35 * f.z + wind * f.z;
          if (f.y > h + 12) Object.assign(f, make(false));
          if (f.x > w + 12) f.x = -12;
          else if (f.x < -12) f.x = w + 12;
        }
        ctx.globalAlpha = 0.35 + f.z * 0.6;
        if (f.crystal) {
          crystal(f);
        } else {
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const restart = () => {
      cancelAnimationFrame(raf);
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      if (lastX !== null) windTarget = Math.max(-2.5, Math.min(2.5, windTarget + (e.clientX - lastX) * 0.01));
      lastX = e.clientX;
    };

    resize();
    frame();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      restart();
    });
    if (!fixed) io.observe(canvas);
    const ro = fixed ? null : new ResizeObserver(() => resize());
    ro?.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", restart);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", restart);
    };
  }, [fixed, density]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none", fixed ? "fixed inset-0 z-[5] h-screen w-screen" : "absolute inset-0 h-full w-full", className)}
    />
  );
}

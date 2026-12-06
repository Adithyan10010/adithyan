import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface ParticleCanvasProps {
  isDark: boolean;
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  activation: number;
  isAccent: boolean;
}

interface SynapticPulse {
  from: number;
  to: number;
  progress: number;
  speed: number;
}

export function ParticleCanvas({ isDark }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let width = 0;
    let height = 0;
    let points: NodePoint[] = [];
    let pulses: SynapticPulse[] = [];
    let rafId = 0;
    let inView = true;
    let frameTick = 0;
    const mouse = { x: -9999, y: -9999 };

    const spawnPulse = (fromIdx?: number) => {
      if (points.length < 2 || pulses.length >= 26) return;
      const startIdx =
        typeof fromIdx === 'number' ? fromIdx : Math.floor(Math.random() * points.length);
      const origin = points[startIdx];
      if (!origin) return;

      let bestIdx = -1;
      let bestDist = 165;
      for (let j = 0; j < points.length; j++) {
        if (j === startIdx) continue;
        const d = Math.hypot(points[j].x - origin.x, points[j].y - origin.y);
        if (d < bestDist && Math.random() > 0.25) {
          bestDist = d;
          bestIdx = j;
        }
      }

      if (bestIdx !== -1) {
        origin.activation = Math.max(origin.activation, 0.85);
        pulses.push({
          from: startIdx,
          to: bestIdx,
          progress: 0,
          speed: 0.018 + Math.random() * 0.016,
        });
      }
    };

    const initSize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(68, Math.max(24, Math.floor((width * height) / 16000)));
      points = Array.from({ length: count }, (_, idx) => {
        const depth = 0.65 + (idx % 5) * 0.14;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.36 * depth,
          vy: (Math.random() - 0.5) * 0.36 * depth,
          depth,
          activation: idx % 6 === 0 ? 0.6 : 0,
          isAccent: idx % 4 === 0,
        };
      });
      pulses = [];
      for (let i = 0; i < 8; i++) spawnPulse();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      frameTick += 1;

      const lineColor = isDark ? '212, 175, 55' : '158, 120, 14';
      const secondaryColor = isDark ? '148, 163, 184' : '100, 116, 139';
      const dotGold = isDark ? '#E7C86E' : '#9E780E';
      const dotMuted = isDark ? 'rgba(161, 161, 170, 0.55)' : 'rgba(82, 82, 91, 0.45)';

      if (!prefersReduced && frameTick % 16 === 0) {
        spawnPulse();
      }

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
          p.activation = Math.max(0, p.activation - 0.018);
        }

        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const boost = Math.max(p.activation, q.activation) * 0.16;
            const alpha = (1 - dist / 145) * (isDark ? 0.22 : 0.16) + boost;
            ctx.strokeStyle =
              p.isAccent || q.isAccent || boost > 0.04
                ? `rgba(${lineColor}, ${Math.min(0.6, alpha).toFixed(3)})`
                : `rgba(${secondaryColor}, ${(alpha * 0.72).toFixed(3)})`;
            ctx.lineWidth = boost > 0.05 ? 1.25 : 0.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 180) {
          const alpha = (1 - md / 180) * (isDark ? 0.52 : 0.36);
          ctx.strokeStyle = `rgba(${lineColor}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();

          if (!prefersReduced && md < 110 && frameTick % 24 === 0) {
            p.activation = 1;
            spawnPulse(i);
          }
        }

        // Expanding neural firing halo
        if (p.activation > 0.06) {
          const haloRadius = (1 - p.activation) * 14 + 4;
          ctx.strokeStyle = `rgba(${lineColor}, ${(p.activation * 0.48).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloRadius, 0, Math.PI * 2);
          ctx.stroke();
        }

        const baseRadius = (p.isAccent ? 2.1 : 1.5) * p.depth;
        const radius = md < 170 ? baseRadius + 1.1 : baseRadius + p.activation * 1.4;
        ctx.fillStyle = md < 170 || p.isAccent || p.activation > 0.25 ? dotGold : dotMuted;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render traveling synaptic signal packets
      if (!prefersReduced) {
        const nextPulses: SynapticPulse[] = [];
        for (const pulse of pulses) {
          const a = points[pulse.from];
          const b = points[pulse.to];
          if (!a || !b) continue;
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          if (dist > 190) continue;

          pulse.progress += pulse.speed;
          if (pulse.progress >= 1) {
            b.activation = 1;
            if (Math.random() > 0.45) spawnPulse(pulse.to);
            continue;
          }

          const px = a.x + (b.x - a.x) * pulse.progress;
          const py = a.y + (b.y - a.y) * pulse.progress;

          const grad = ctx.createRadialGradient(px, py, 0, px, py, 7);
          grad.addColorStop(0, isDark ? 'rgba(231, 200, 110, 0.95)' : 'rgba(158, 120, 14, 0.9)');
          grad.addColorStop(1, `rgba(${lineColor}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isDark ? '#FFF7D6' : '#9E780E';
          ctx.beginPath();
          ctx.arc(px, py, 1.9, 0, Math.PI * 2);
          ctx.fill();

          nextPulses.push(pulse);
        }
        pulses = nextPulses;
      }

      if (!prefersReduced && inView) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible && !inView) {
          inView = true;
          if (!prefersReduced) draw();
        } else {
          inView = visible;
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(parent);
    parent.addEventListener('pointermove', onPointerMove, { passive: true });
    parent.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', initSize);

    initSize();
    draw();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', initSize);
    };
  }, [isDark, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export function CursorGlow({ isDark }: { isDark: boolean }) {
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: -400,
    y: -400,
    active: false,
  });

  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    let raf = 0;
    let latestX = -400;
    let latestY = -400;

    const update = () => {
      raf = 0;
      setPos({ x: latestX, y: latestY, active: true });
    };

    const onMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (!raf) {
        raf = requestAnimationFrame(update);
      }
    };

    const onLeave = () => {
      setPos((prev) => ({ ...prev, active: false }));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [prefersReduced]);

  if (prefersReduced || !pos.active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden md:block transition-opacity duration-300"
      style={{
        background: isDark
          ? `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(212, 175, 55, 0.085), rgba(56, 189, 248, 0.025) 42%, transparent 72%)`
          : `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, rgba(158, 120, 14, 0.08), transparent 68%)`,
      }}
    />
  );
}

import { useRef, useState, type ReactNode, type PointerEvent } from 'react';
import { useReducedMotion } from 'motion/react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  goldHighlight?: boolean;
  onClick?: () => void;
}

export function TiltCard({
  children,
  className = '',
  goldHighlight = false,
  onClick,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovered: false });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 8;
    const rx = (0.5 - py) * 8;
    setTilt({
      rx,
      ry,
      mx: px * 100,
      my: py * 100,
      hovered: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovered: false }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: prefersReduced
          ? undefined
          : `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(${tilt.hovered ? '-3px' : '0px'})`,
      }}
      className={`relative overflow-hidden rounded-2xl transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        goldHighlight ? 'glass-card-gold' : 'glass-card'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: tilt.hovered && !prefersReduced ? 1 : 0,
          background: `radial-gradient(320px circle at ${tilt.mx}% ${tilt.my}%, rgba(212, 175, 55, 0.14), transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}

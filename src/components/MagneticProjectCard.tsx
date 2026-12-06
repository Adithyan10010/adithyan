import { useRef, type PointerEvent, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface MagneticProjectCardProps {
  children: ReactNode;
  className?: string;
  goldHighlight?: boolean;
  onClick?: () => void;
}

const MAGNETIC_SPRING = { stiffness: 260, damping: 22, mass: 0.45 };

export function MagneticProjectCard({
  children,
  className = '',
  goldHighlight = false,
  onClick,
}: MagneticProjectCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlowX = useMotionValue(50);
  const rawGlowY = useMotionValue(50);
  const rawGlowOpacity = useMotionValue(0);

  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);
  const rotateX = useSpring(rawRotateX, MAGNETIC_SPRING);
  const rotateY = useSpring(rawRotateY, MAGNETIC_SPRING);
  const glowX = useSpring(rawGlowX, { stiffness: 320, damping: 28 });
  const glowY = useSpring(rawGlowY, { stiffness: 320, damping: 28 });
  const glowOpacity = useSpring(rawGlowOpacity, { stiffness: 260, damping: 26 });

  const spotlightBackground = useMotionTemplate`radial-gradient(340px circle at ${glowX}% ${glowY}%, rgba(212, 175, 55, 0.16), transparent 68%)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const dx = px - 0.5;
    const dy = py - 0.5;

    // Subtle magnetic translation toward pointer + gentle 3D tilt
    rawX.set(dx * 16);
    rawY.set(dy * 14);
    rawRotateY.set(dx * 7);
    rawRotateX.set(-dy * 7);
    rawGlowX.set(px * 100);
    rawGlowY.set(py * 100);
    rawGlowOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlowOpacity.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={prefersReduced ? undefined : { scale: 1.012 }}
      whileTap={prefersReduced ? undefined : { scale: 0.992 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      style={
        prefersReduced
          ? undefined
          : {
              x,
              y,
              rotateX,
              rotateY,
              transformPerspective: 1000,
            }
      }
      className={`relative overflow-hidden rounded-2xl will-change-transform ${
        goldHighlight ? 'glass-card-gold' : 'glass-card'
      } ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: prefersReduced ? 0 : glowOpacity,
          background: spotlightBackground,
        }}
      />
      {children}
    </motion.div>
  );
}

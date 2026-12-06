import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

interface ParallaxHeadingProps {
  children: ReactNode;
  className?: string;
  range?: number;
}

export function ParallaxHeading({
  children,
  className = '',
  range = 14,
}: ParallaxHeadingProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], [range, -range]);
  const smoothY = useSpring(rawY, {
    stiffness: 150,
    damping: 28,
    mass: 0.35,
  });

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={prefersReduced ? undefined : { y: smoothY, willChange: 'transform' }}>
        {children}
      </motion.div>
    </div>
  );
}

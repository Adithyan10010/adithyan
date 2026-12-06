import { motion, useReducedMotion } from 'motion/react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  animateOnMount?: boolean;
}

export function BrandLogo({
  size = 36,
  className = '',
  animateOnMount = true,
}: BrandLogoProps) {
  const prefersReduced = useReducedMotion();
  const shouldAnimate = animateOnMount && !prefersReduced;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id="adithyan-gold-grad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E7C86E" />
          <stop offset="55%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9E780E" />
        </linearGradient>
      </defs>

      {/* Architectural hexagonal frame */}
      <motion.path
        d="M32 4L56 18V46L32 60L8 46V18L32 4Z"
        stroke="url(#adithyan-gold-grad)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={shouldAnimate ? { pathLength: 0, opacity: 0.3 } : { pathLength: 1, opacity: 1 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Geometric 'A' monogram */}
      <motion.path
        d="M21 45L32 17L43 45"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Crossbar with precision node */}
      <motion.path
        d="M25.5 36.5H38.5"
        stroke="url(#adithyan-gold-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.45, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Apex dot accent */}
      <motion.circle
        cx="32"
        cy="17"
        r="2.6"
        fill="#D4AF37"
        initial={shouldAnimate ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.85, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

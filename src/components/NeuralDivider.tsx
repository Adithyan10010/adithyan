import { motion, useReducedMotion } from 'motion/react';

export function NeuralDivider() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px w-full max-w-6xl overflow-hidden px-6"
    >
      <div className="relative h-px w-full bg-black/10 dark:bg-white/10">
        {!prefersReduced && (
          <motion.div
            initial={{ x: '-20%', opacity: 0 }}
            animate={{ x: ['-15%', '115%'], opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: 'easeInOut',
            }}
            className="absolute inset-y-0 w-40 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          />
        )}
        <span className="absolute left-1/4 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#9E780E]/50 dark:bg-[#D4AF37]/60" />
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF37]/60 bg-[#FAF9F5] dark:bg-[#07070A]" />
        <span className="absolute left-3/4 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#9E780E]/50 dark:bg-[#D4AF37]/60" />
      </div>
    </div>
  );
}

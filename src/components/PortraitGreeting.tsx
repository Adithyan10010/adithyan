import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface PortraitGreetingProps {
  visible: boolean;
}

export function PortraitGreeting({ visible }: PortraitGreetingProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Speech prompt bubble */}
          <motion.div
            role="status"
            aria-live="polite"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.88 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="glass-card-gold pointer-events-none absolute -top-3 right-0 z-30 rounded-2xl rounded-bl-sm px-3.5 py-2 shadow-lg sm:-right-8"
          >
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.75)]"
              />
              <span className="whitespace-nowrap font-display text-xs font-bold tracking-tight text-[#0A0A0F] dark:text-[#F5F5F7]">
                Hello ..
              </span>
            </div>
            {/* Speech bubble pointer */}
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-3 h-3 w-3 rotate-45 border-b border-r border-[#9E780E]/30 bg-white/90 dark:border-[#D4AF37]/30 dark:bg-[#14151D]"
            />
          </motion.div>

          {/* Raised waving hand rising beside the portrait shoulder */}
          <motion.div
            aria-hidden="true"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.65, rotate: -18 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    rotate: [-8, 18, -10, 14, -4, 0],
                  }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.72, rotate: -14 }
            }
            transition={{
              opacity: { duration: 0.2 },
              y: { type: 'spring', stiffness: 320, damping: 22 },
              scale: { type: 'spring', stiffness: 320, damping: 22 },
              rotate: prefersReduced
                ? { duration: 0 }
                : {
                    duration: 1.05,
                    ease: 'easeInOut',
                    repeat: Infinity,
                    repeatDelay: 0.6,
                  },
            }}
            style={{ transformOrigin: '50% 90%' }}
            className="pointer-events-none absolute -right-2 bottom-6 z-20 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#9E780E]/35 bg-[#FAF9F5]/95 shadow-[0_14px_30px_-10px_rgba(158,120,14,0.35)] backdrop-blur-md sm:-right-4 sm:bottom-8 sm:h-16 sm:w-16 dark:border-[#D4AF37]/40 dark:bg-[#111219]/95 dark:shadow-[0_14px_32px_-10px_rgba(212,175,55,0.32)]"
          >
            <svg
              viewBox="0 0 64 64"
              fill="none"
              className="h-9 w-9 sm:h-10 sm:w-10"
              aria-hidden="true"
            >
              {/* Subtle wave motion arcs */}
              <path
                d="M12 22C13.5 16.5 17 12.5 21.5 10"
                stroke="#D4AF37"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M52 24C51 18.5 48 14.5 44 11.5"
                stroke="#D4AF37"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.85"
              />
              {/* Raised open hand */}
              <path
                d="M23 33V17.5C23 15.6 24.5 14 26.5 14C28.4 14 30 15.6 30 17.5V29M30 29V13.5C30 11.6 31.6 10 33.5 10C35.4 10 37 11.6 37 13.5V29M37 29V16.5C37 14.6 38.6 13 40.5 13C42.4 13 44 14.6 44 16.5V35.5C44 43.5 38.5 50 30.8 50C24.2 50 19.6 45.7 17.2 39.2L14.3 31.8C13.6 30 14.5 28 16.3 27.3C18.1 26.6 20.1 27.5 20.8 29.3L23 35V33Z"
                fill="rgba(212, 175, 55, 0.2)"
                stroke="#D4AF37"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

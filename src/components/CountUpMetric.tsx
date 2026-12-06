import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface CountUpMetricProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

export function CountUpMetric({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
}: CountUpMetricProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<string>(
    prefersReduced ? value.toFixed(decimals) : (0).toFixed(decimals)
  );
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(value.toFixed(decimals));
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDisplayValue(value.toFixed(decimals));
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true;
            const start = performance.now();
            const duration = 1350;

            const step = (now: number) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              const current = value * eased;
              setDisplayValue(current.toFixed(decimals));
              if (progress < 1) {
                rafId = requestAnimationFrame(step);
              } else {
                setDisplayValue(value.toFixed(decimals));
              }
            };

            rafId = requestAnimationFrame(step);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, decimals, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}

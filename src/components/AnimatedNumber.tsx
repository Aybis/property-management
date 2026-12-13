import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  startRatio?: number;
  replayKey?: number;
}

export function AnimatedNumber({
  value,
  duration = 1100,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
  startRatio = 0.65,
  replayKey = 0,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value * startRatio);
  const prevValueRef = useRef(value * startRatio);
  const prevReplayRef = useRef(replayKey);

  useEffect(() => {
    const isReplay = prevReplayRef.current !== replayKey;
    prevReplayRef.current = replayKey;

    const startVal = isReplay ? value * startRatio : prevValueRef.current;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutQuart for crisp SaaS counter deceleration
      const eased = 1 - Math.pow(1 - t, 4);
      const current = startVal + (value - startVal) * eased;
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevValueRef.current = value;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration, startRatio, replayKey]);

  const formatted = display.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

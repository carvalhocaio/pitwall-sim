import { useEffect, useRef, useState } from "react";

interface NumberTickerProps {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}

export function NumberTicker({
  value,
  decimals = 1,
  suffix = "",
  className = "",
}: NumberTickerProps) {
  const [display, setDisplay] = useState<number>(value);
  const currentRef = useRef<number>(value);

  useEffect(() => {
    const startVal = currentRef.current;
    const targetVal = value;
    if (Math.abs(targetVal - startVal) < 1e-4) {
      currentRef.current = targetVal;
      setDisplay(targetVal);
      return;
    }

    let startTime: number | null = null;
    const duration = 180;
    let rafId = 0;

    const step = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }
      const t = Math.max(0, Math.min(1, (now - startTime) / duration));
      const eased = 1 - (1 - t) ** 3;
      const next = startVal + (targetVal - startVal) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentRef.current = targetVal;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span className={`tabular ${className}`}>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

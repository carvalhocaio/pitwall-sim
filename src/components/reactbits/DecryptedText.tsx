import { useEffect, useMemo, useState, type ComponentPropsWithoutRef } from "react";

type DecryptedTextProps = {
  text: string;
  speed?: number;
  className?: string;
  encryptedClassName?: string;
} & Omit<ComponentPropsWithoutRef<"span">, "children">;

export function DecryptedText({
  text,
  speed = 24,
  className = "",
  encryptedClassName = "text-(--accent)",
  ...props
}: DecryptedTextProps) {
  const [revealedCount, setRevealedCount] = useState<number>(text.length);
  const [tick, setTick] = useState(0);

  const pool = useMemo(() => {
    const uniq = Array.from(new Set(text.split(""))).filter((c) => c !== " ");
    return uniq.length > 0 ? uniq : ["P", "I", "T", "F", "1"];
  }, [text]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setRevealedCount(text.length);
      return;
    }

    setRevealedCount(0);
    const id = setInterval(() => {
      setRevealedCount((prev) => {
        if (prev >= text.length) {
          clearInterval(id);
          return prev;
        }
        return prev + 1;
      });
      setTick((t) => t + 1);
    }, speed);

    return () => clearInterval(id);
  }, [text, speed]);

  return (
    <span className="inline-block whitespace-pre-wrap" {...props}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split("").map((char, idx) => {
          const done = char === " " || idx < revealedCount;
          const displayChar = done
            ? char
            : pool[(idx * 7 + tick) % pool.length];
          return (
            <span key={idx} className={done ? className : encryptedClassName}>
              {displayChar}
            </span>
          );
        })}
      </span>
    </span>
  );
}

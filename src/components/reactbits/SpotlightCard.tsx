import { useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";
import { cn } from "@/lib/utils";
import styles from "./spotlight-card.module.css";

type SpotlightCardProps = ComponentPropsWithoutRef<"div">;

export function SpotlightCard({
  children,
  className = "",
  onMouseMove,
  onMouseLeave,
  ...props
}: SpotlightCardProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    onMouseMove?.(e);
  };

  const handleLeave = (e: MouseEvent<HTMLDivElement>) => {
    setPos(null);
    onMouseLeave?.(e);
  };

  return (
    <div
      className={cn(
        styles.card,
        "border border-(--border) bg-(--surface-elevated) backdrop-blur-md transition-colors",
        className,
      )}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...props}
    >
      {pos && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background: `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, var(--accent-soft), transparent 72%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

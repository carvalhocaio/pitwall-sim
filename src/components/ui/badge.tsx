import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] tracking-wide uppercase",
  {
    variants: {
      variant: {
        default: "border-(--border) bg-(--surface) text-(--dim)",
        accent: "border-(--accent-border) bg-(--accent-soft) text-(--accent)",
        emerald: "border-(--emerald)/40 bg-(--emerald)/12 text-(--emerald)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}

import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-mono text-xs font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "border border-(--border) bg-(--surface) text-(--text) hover:border-(--accent-border) hover:bg-(--surface-interactive)",
        accent:
          "border border-(--accent) bg-(--accent) text-(--accent-contrast) hover:opacity-90",
        outline:
          "border border-(--border) bg-transparent text-(--text) hover:border-(--accent-border) hover:text-(--accent)",
        ghost:
          "border border-transparent bg-transparent text-(--dim) hover:text-(--text) hover:bg-(--surface)",
      },
      size: {
        default: "h-8 px-3 py-1.5",
        sm: "h-7 px-2.5 text-[11px]",
        icon: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

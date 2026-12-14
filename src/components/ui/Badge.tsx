import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/format";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[4px] px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "bg-surface-2 text-foreground border border-border/20",
        brand: "bg-brand text-foreground",
        success: "bg-success/20 text-foreground border border-success",
        danger: "bg-danger/20 text-foreground border border-danger",
        star: "bg-star/15 text-star border border-star/40",
        outline: "bg-transparent text-foreground border border-border/35",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

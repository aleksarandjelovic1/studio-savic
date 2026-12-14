import * as React from "react";
import { cn } from "@/lib/utils/format";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-[4px] bg-surface-2", className)}
      {...props}
    />
  );
}

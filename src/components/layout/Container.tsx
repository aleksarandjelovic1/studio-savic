import * as React from "react";
import { cn } from "@/lib/utils/format";

export type ContainerSize = "regular" | "wide";
export type ContainerElement = "div" | "section" | "header" | "footer" | "main";

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  size?: ContainerSize;
  as?: ContainerElement;
}

const sizeClasses: Record<ContainerSize, string> = {
  regular: "max-w-[1176px]",
  wide: "max-w-[1280px]",
};

export function Container({
  size = "regular",
  as: Component = "div",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn("mx-auto w-full sm:px-6", sizeClasses[size], className)}
      {...props}
    >
      {children}
    </Component>
  );
}

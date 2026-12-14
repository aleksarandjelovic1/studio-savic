import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/format";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 rounded-[4px] font-sans font-normal tracking-normal transition-colors duration-150 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand text-foreground hover:bg-brand-light active:bg-brand",
        secondary:
          "bg-surface-2 text-foreground hover:bg-surface-3 border border-border/15",
        outline:
          "border border-border/30 bg-transparent text-foreground hover:bg-surface hover:border-border/50",
        ghost: "bg-transparent text-foreground hover:bg-surface-2",
        danger: "bg-danger text-foreground hover:opacity-90",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-12 px-6 text-base",
        lg: "h-13 px-7 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {isLoading ? (
          <Loader2
            className="h-5 w-5 animate-spin shrink-0"
            aria-hidden="true"
          />
        ) : (
          leftIcon && (
            <span
              className="inline-flex shrink-0 items-center"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )
        )}

        <span className="font-semibold">
          {isLoading && loadingText ? loadingText : children}
        </span>

        {!isLoading && rightIcon && (
          <span
            className="inline-flex shrink-0 items-center"
            aria-hidden="true"
          >
            {rightIcon}
          </span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

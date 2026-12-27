import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--su-primary,#FF6B00)] text-white shadow-sm hover:brightness-95 active:scale-[0.99]",
        secondary:
          "bg-[var(--su-accent-soft,#FFF0E5)] text-[var(--su-primary,#FF6B00)] hover:bg-[#ffe4d0]",
        outline:
          "border border-[var(--su-border,#E2E8F0)] bg-white text-[var(--su-heading,#0F172A)] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]",
        ghost:
          "text-[var(--su-text,#475569)] hover:bg-[#F8FAFC] hover:text-[var(--su-heading,#0F172A)]",
        danger: "bg-[#DC2626] text-white shadow-sm hover:bg-[#B91C1C]",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-10 px-4 py-2 text-sm",
        lg: "h-11 px-6 text-base",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

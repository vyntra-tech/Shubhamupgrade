import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]",
        orange: "bg-[#FFF0E5] text-[#FF6B00] border border-[#FFD8BF]",
        success: "bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]",
        error: "bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]",
        navy: "bg-[#0F172A] text-white",
        outline: "border border-[#E2E8F0] text-[#475569] bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

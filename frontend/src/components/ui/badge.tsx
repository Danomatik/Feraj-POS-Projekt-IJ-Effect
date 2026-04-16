import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "muted";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 text-xs font-medium rounded-full",
        {
          "bg-white/10 text-white": variant === "default",
          "bg-white text-black": variant === "accent",
          "bg-white/5 text-muted": variant === "muted",
        },
        className
      )}
      {...props}
    />
  );
}

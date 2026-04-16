import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/20 disabled:opacity-50 disabled:pointer-events-none",
          {
            "bg-white text-black hover:bg-white/90": variant === "primary",
            "bg-card text-white hover:bg-card-hover border border-border":
              variant === "secondary",
            "text-white hover:text-white/80 hover:bg-white/5":
              variant === "ghost",
            "border border-white/20 text-white hover:bg-white/5":
              variant === "outline",
          },
          {
            "text-sm px-4 py-2 rounded-lg": size === "sm",
            "text-sm px-6 py-3 rounded-lg": size === "md",
            "text-base px-8 py-4 rounded-xl": size === "lg",
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export { Button };

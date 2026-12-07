import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => {
    const variantStyles = {
      default: "bg-amber-400 text-[#0A1024] hover:bg-amber-300 shadow-[0_0_22px_rgba(245,158,11,0.18)]",
      ghost: "bg-transparent text-amber-300 hover:bg-amber-400/10 hover:text-amber-200",
      outline: "border border-amber-400/30 bg-amber-400/5 text-amber-200 hover:bg-amber-400/10 hover:border-amber-300/50",
    }[variant];
    const sizeStyles = {
      default: "h-10 px-4 py-2",
      sm: "h-8 rounded-lg px-3 text-xs",
      lg: "h-12 rounded-xl px-6 text-base",
      icon: "h-10 w-10 rounded-xl p-0",
    }[size];

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 disabled:pointer-events-none disabled:opacity-40",
          variantStyles,
          sizeStyles,
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";

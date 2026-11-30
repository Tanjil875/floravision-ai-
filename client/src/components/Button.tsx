import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

export type ButtonVariant = "primary" | "secondary" | "sage" | "ghost" | "danger" | "cream" | "onDark";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-forest text-cream shadow-soft hover:bg-[#1f4d39] active:bg-[#12301f] disabled:bg-forest/40",
  secondary:
    "border border-forest/25 bg-transparent text-forest hover:border-forest/50 hover:bg-forest/[0.04]",
  sage: "bg-sage text-forest hover:bg-[#cfe2c9] active:bg-[#c3d9bd]",
  ghost: "text-forest hover:bg-forest/[0.06]",
  danger: "bg-clay text-cream hover:bg-[#93462f]",
  cream: "bg-cream text-forest hover:bg-white shadow-soft",
  onDark: "border border-cream/35 bg-transparent text-cream hover:border-cream/65 hover:bg-cream/10",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px] gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-[52px] px-7 text-[15px] gap-2.5",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  full = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex select-none items-center justify-center rounded-full font-medium transition-all duration-200 ease-botanical",
    "disabled:pointer-events-none disabled:opacity-50",
    "active:scale-[0.985]",
    variants[variant],
    sizes[size],
    full && "w-full",
    className
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", full, loading, className, children, disabled, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={buttonStyles({ variant, size, full, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
});

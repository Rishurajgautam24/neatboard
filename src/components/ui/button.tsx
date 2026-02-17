import { type ButtonHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";

type ButtonVariant = "primary" | "wire" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
    primary:
        "bg-ink text-white hover:bg-signal active:brightness-90 focus:outline-3 focus:outline-signal focus:outline-offset-2",
    wire:
        "bg-transparent text-ink border border-ink hover:bg-ink hover:text-white focus:outline-3 focus:outline-signal focus:outline-offset-2",
    ghost:
        "bg-transparent text-graphite hover:text-ink link-underline focus:outline-none",
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-3.5 text-base",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            variant = "primary",
            size = "md",
            loading = false,
            disabled,
            className,
            children,
            ...props
        },
        ref
    ) => {
        return (
            <button
                ref={ref}
                disabled={disabled || loading}
                className={clsx(
                    "inline-flex items-center justify-center gap-2 cursor-pointer",
                    "font-semibold uppercase tracking-wider",
                    "rounded-[2px] transition-all duration-200",
                    "hover:-translate-y-px active:translate-y-0",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0",
                    variantStyles[variant],
                    sizeStyles[size],
                    className
                )}
                {...props}
            >
                {loading ? (
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                    children
                )}
            </button>
        );
    }
);

Button.displayName = "Button";

export { Button };
export type { ButtonProps };

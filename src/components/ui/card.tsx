import { type ReactNode } from "react";
import { clsx } from "clsx";

interface CardProps {
    children: ReactNode;
    className?: string;
    accent?: boolean;
    onClick?: () => void;
}

function Card({ children, className, accent = false, onClick }: CardProps) {
    return (
        <div
            onClick={onClick}
            className={clsx(
                "border border-ash bg-paper p-6",
                "transition-transform duration-200 ease-out",
                accent && "card-accent",
                onClick && "cursor-pointer hover:translate-x-1",
                className
            )}
        >
            {children}
        </div>
    );
}

interface CardTitleProps {
    children: ReactNode;
    className?: string;
}

function CardTitle({ children, className }: CardTitleProps) {
    return (
        <h3
            className={clsx(
                "font-display text-lg font-bold tracking-tight text-ink",
                className
            )}
        >
            {children}
        </h3>
    );
}

interface CardMetaProps {
    children: ReactNode;
    className?: string;
}

function CardMeta({ children, className }: CardMetaProps) {
    return (
        <p className={clsx("label-mono mt-2", className)}>
            {children}
        </p>
    );
}

export { Card, CardTitle, CardMeta };
export type { CardProps };

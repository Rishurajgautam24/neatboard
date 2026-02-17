"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { clsx } from "clsx";
import { X } from "lucide-react";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    className?: string;
}

function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
    const overlayRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
        }

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    function handleOverlayClick(e: React.MouseEvent) {
        if (e.target === overlayRef.current) onClose();
    }

    return (
        <div
            ref={overlayRef}
            onClick={handleOverlayClick}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 animate-in fade-in"
        >
            <div
                ref={contentRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={clsx(
                    "relative w-full max-w-[480px] mx-4",
                    "bg-paper border border-ash rounded-[4px]",
                    "p-8 animate-in zoom-in-95 fade-in duration-200",
                    className
                )}
            >
                <div className="flex items-center justify-between mb-6">
                    {title && (
                        <h2 className="label-mono text-sm text-ink">{title}</h2>
                    )}
                    <button
                        onClick={onClose}
                        aria-label="Close modal"
                        className="ml-auto text-graphite hover:text-ink cursor-pointer transition-colors"
                    >
                        <X size={18} strokeWidth={1.5} />
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}

export { Modal };
export type { ModalProps };

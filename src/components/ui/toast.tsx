"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { clsx } from "clsx";

type ToastType = "success" | "error" | "info";

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used within ToastProvider");
    return ctx;
}

const borderColors: Record<ToastType, string> = {
    success: "border-l-success",
    error: "border-l-danger",
    info: "border-l-info",
};

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
    return (
        <div
            role="alert"
            className={clsx(
                "flex items-center gap-3 px-4 py-3",
                "bg-paper border border-ash border-l-[3px] rounded-[2px]",
                "text-sm text-ink",
                "animate-in slide-in-from-top fade-in duration-300",
                borderColors[toast.type]
            )}
        >
            <span className="flex-1">{toast.message}</span>
            <button
                onClick={() => onDismiss(toast.id)}
                className="text-graphite hover:text-ink cursor-pointer text-xs uppercase tracking-wider font-mono"
            >
                ×
            </button>
        </div>
    );
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const dismiss = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const addToast = useCallback(
        (message: string, type: ToastType = "info") => {
            const id = crypto.randomUUID();
            setToasts((prev) => [...prev, { id, message, type }]);
            setTimeout(() => dismiss(id), 4000);
        },
        [dismiss]
    );

    return (
        <ToastContext.Provider value={{ toast: addToast }}>
            {children}
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-full max-w-md px-4">
                {toasts.map((t) => (
                    <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

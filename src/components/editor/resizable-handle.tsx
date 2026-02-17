"use client";

import { useCallback, useRef, useEffect } from "react";

interface ResizableHandleProps {
    onResize: (editorFraction: number) => void;
    editorPanelId: string;
}

export function ResizableHandle({ onResize, editorPanelId }: ResizableHandleProps) {
    const handleRef = useRef<HTMLDivElement>(null);
    const draggingRef = useRef(false);
    const startRectRef = useRef<DOMRect | null>(null);
    const lastFractionRef = useRef(0);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        draggingRef.current = true;

        // Grandparent is the actual flex row container (parent is the 6px wrapper div)
        const flexContainer = handleRef.current?.parentElement?.parentElement;
        if (flexContainer) {
            startRectRef.current = flexContainer.getBoundingClientRect();
        }

        // Full-screen overlay blocks iframe from stealing mouse events
        const overlay = document.createElement("div");
        overlay.id = "resize-overlay";
        overlay.style.cssText =
            "position:fixed;inset:0;z-index:9999;cursor:col-resize;";
        document.body.appendChild(overlay);

        handleRef.current?.classList.add("bg-signal");
        handleRef.current?.classList.remove("bg-ash");
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!draggingRef.current || !startRectRef.current) return;

            const rect = startRectRef.current;
            const fraction = (e.clientX - rect.left) / rect.width;
            const clamped = Math.min(0.8, Math.max(0.25, fraction));
            lastFractionRef.current = clamped;

            // Direct DOM update — no React re-render, zero jank
            const editorPanel = document.getElementById(editorPanelId);
            if (editorPanel) {
                editorPanel.style.flex = `0 0 ${clamped * 100}%`;
            }
        };

        const handleMouseUp = () => {
            if (!draggingRef.current) return;
            draggingRef.current = false;

            document.getElementById("resize-overlay")?.remove();
            handleRef.current?.classList.remove("bg-signal");
            handleRef.current?.classList.add("bg-ash");

            // Commit final value to React state only once on mouseup
            if (lastFractionRef.current > 0) {
                onResize(lastFractionRef.current);
            }

            startRectRef.current = null;
        };

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);

        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
            document.getElementById("resize-overlay")?.remove();
        };
    }, [onResize, editorPanelId]);

    return (
        <div
            ref={handleRef}
            onMouseDown={handleMouseDown}
            className="w-[6px] h-full shrink-0 cursor-col-resize bg-ash hover:bg-signal/60 transition-colors relative group"
        >
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="w-1 h-1 rounded-full bg-graphite" />
                <span className="w-1 h-1 rounded-full bg-graphite" />
                <span className="w-1 h-1 rounded-full bg-graphite" />
            </div>
        </div>
    );
}

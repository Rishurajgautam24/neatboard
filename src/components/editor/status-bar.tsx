"use client";

import { useEditorStore } from "@/store/editor.store";

export function StatusBar() {
    const { isSaving, hasUnsavedChanges, lastSavedAt, content } = useEditorStore();

    const totalSections = content?.sections.length ?? 0;

    const getTimeAgo = (date: Date) => {
        const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
        if (seconds < 60) return `${seconds}S AGO`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}M AGO`;
        const hours = Math.floor(minutes / 60);
        return `${hours}H AGO`;
    };

    return (
        <div className="h-8 bg-ink flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-2 label-mono text-[11px] text-paper/50">
                {isSaving ? (
                    <>
                        <span className="w-1.5 h-1.5 bg-warning rounded-full animate-pulse" />
                        SAVING...
                    </>
                ) : hasUnsavedChanges ? (
                    <>
                        <span className="w-1.5 h-1.5 bg-danger rounded-full" />
                        UNSAVED
                    </>
                ) : lastSavedAt ? (
                    <>
                        <span className="w-1.5 h-1.5 bg-success rounded-full" />
                        AUTOSAVED {getTimeAgo(lastSavedAt)}
                    </>
                ) : (
                    <>
                        <span className="w-1.5 h-1.5 bg-graphite rounded-full" />
                        READY
                    </>
                )}
            </div>

            <div className="label-mono text-[11px] text-paper/50">
                {totalSections > 0 && `${totalSections} SECTION${totalSections !== 1 ? "S" : ""}`}
            </div>
        </div>
    );
}

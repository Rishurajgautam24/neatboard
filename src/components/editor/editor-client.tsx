"use client";

import { useCallback, useEffect, useState } from "react";
import { useEditorStore } from "@/store/editor.store";
import { useAutosave } from "@/hooks/use-autosave";
import { Toolbar } from "@/components/editor/toolbar";
import { EditorPanel } from "@/components/editor/editor-panel";
import { PreviewPanel } from "@/components/editor/preview-panel";
import { KeywordPanel } from "@/components/editor/keyword-panel";
import { StatusBar } from "@/components/editor/status-bar";
import { SectionNav } from "@/components/editor/section-nav";
import { ResizableHandle } from "@/components/editor/resizable-handle";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { ResumeVersionWithContent } from "@/modules/version/version.service";
import { Edit, Eye } from "lucide-react";

interface EditorClientProps {
  version: ResumeVersionWithContent;
}

export function EditorClient({ version }: EditorClientProps) {
  const { setVersion } = useEditorStore();
  const [showKeywordPanel, setShowKeywordPanel] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [editorFraction, setEditorFraction] = useState(0.5);
  useAutosave();

  useEffect(() => {
    setVersion(version.id, version.content, version.templateId);
  }, [version, setVersion]);

  const handleResize = useCallback((fraction: number) => {
    setEditorFraction(fraction);
  }, []);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-paper">
      {/* ── Ink Toolbar ── */}
      <Toolbar
        onKeywordPanelToggle={() => setShowKeywordPanel(!showKeywordPanel)}
        showKeywordPanel={showKeywordPanel}
      />

      {/* ── Main Content Area ── */}
      <div className="flex-1 flex overflow-hidden pb-14 lg:pb-0">
        {/* Section Nav Sidebar (desktop only) */}
        <div className="hidden lg:flex">
          <SectionNav
            onKeywordToggle={() => setShowKeywordPanel(!showKeywordPanel)}
            showKeywords={showKeywordPanel}
          />
        </div>

        {/* Mobile: Show only one panel at a time (full width) */}
        {mobileTab === "edit" && (
          <div className="overflow-y-auto bg-paper w-full lg:hidden">
            <EditorPanel />
          </div>
        )}

        {mobileTab === "preview" && (
          <div className="bg-ink overflow-hidden w-full lg:hidden">
            <PreviewPanel />
          </div>
        )}

        {/* Desktop: Both panels visible with split view */}
        <div
          id="editor-panel"
          className="hidden lg:block overflow-y-auto bg-paper"
          style={{ flex: `0 0 ${editorFraction * 100}%` }}
        >
          <EditorPanel />
        </div>

        <div className="hidden lg:flex self-stretch">
          <ResizableHandle
            onResize={handleResize}
            editorPanelId="editor-panel"
          />
        </div>

        <div className="hidden lg:flex lg:flex-1 bg-ink overflow-hidden">
          <PreviewPanel />
        </div>

        {showKeywordPanel && (
          <div className="hidden lg:block shrink-0">
            <KeywordPanel />
          </div>
        )}
      </div>

      {/* ── Mobile Tab Bar (FIXED at Bottom) ── */}
      <div className="fixed bottom-0 left-0 right-0 lg:hidden flex bg-ink border-t border-paper/10 safe-area-bottom z-50">
        <button
          onClick={() => setMobileTab("edit")}
          className={`flex-1 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer touch-target ${
            mobileTab === "edit"
              ? "text-paper border-t-2 border-signal"
              : "text-paper/40"
          }`}
        >
          <Edit size={18} strokeWidth={1.5} />
          <span className="label-mono text-xs">EDIT</span>
        </button>
        <button
          onClick={() => setMobileTab("preview")}
          className={`flex-1 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer touch-target ${
            mobileTab === "preview"
              ? "text-paper border-t-2 border-signal"
              : "text-paper/40"
          }`}
        >
          <Eye size={18} strokeWidth={1.5} />
          <span className="label-mono text-xs">PREVIEW</span>
        </button>
      </div>

      {/* ── Status Bar (Desktop only) ── */}
      <div className="hidden lg:block">
        <StatusBar />
      </div>

      {/* ── Mobile Keyword Panel (Bottom Sheet) ── */}
      <BottomSheet
        isOpen={showKeywordPanel}
        onClose={() => setShowKeywordPanel(false)}
        title="KEYWORDS"
      >
        <KeywordPanel />
      </BottomSheet>
    </div>
  );
}

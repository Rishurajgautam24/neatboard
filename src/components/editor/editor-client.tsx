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
import type { ResumeVersionWithContent } from "@/modules/version/version.service";

interface EditorClientProps {
  version: ResumeVersionWithContent;
}

export function EditorClient({ version }: EditorClientProps) {
  const { setVersion } = useEditorStore();
  const [showKeywordPanel, setShowKeywordPanel] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [editorFraction, setEditorFraction] = useState(0.55);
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

      {/* ── Mobile Tab Bar (< 1024px) ── */}
      <div className="lg:hidden flex bg-ink border-t border-paper/10">
        <button
          onClick={() => setMobileTab("edit")}
          className={`flex-1 py-2.5 text-center label-mono text-xs transition-colors cursor-pointer ${mobileTab === "edit"
            ? "text-paper border-b-2 border-signal"
            : "text-paper/40"
            }`}
        >
          EDIT
        </button>
        <button
          onClick={() => setMobileTab("preview")}
          className={`flex-1 py-2.5 text-center label-mono text-xs transition-colors cursor-pointer ${mobileTab === "preview"
            ? "text-paper border-b-2 border-signal"
            : "text-paper/40"
            }`}
        >
          PREVIEW
        </button>
      </div>

      {/* ── Main Content Area ── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Section Nav Sidebar (desktop only) */}
        <div className="hidden lg:flex">
          <SectionNav
            onKeywordToggle={() => setShowKeywordPanel(!showKeywordPanel)}
            showKeywords={showKeywordPanel}
          />
        </div>

        {/* Editor Panel */}
        <div
          id="editor-panel"
          className={`overflow-y-auto bg-paper ${mobileTab !== "edit" ? "hidden lg:block" : ""
            }`}
          style={{ flex: `0 0 ${editorFraction * 100}%` }}
        >
          <EditorPanel />
        </div>

        {/* Resizable Drag Handle (desktop only) */}
        <div className="hidden lg:flex self-stretch">
          <ResizableHandle onResize={handleResize} editorPanelId="editor-panel" />
        </div>

        {/* Preview Panel */}
        <div
          className={`flex-1 overflow-hidden bg-ink ${mobileTab !== "preview" ? "hidden lg:block" : ""
            }`}
        >
          <PreviewPanel />
        </div>

        {/* Keyword Panel */}
        {showKeywordPanel && (
          <div className="hidden lg:block shrink-0">
            <KeywordPanel />
          </div>
        )}
      </div>

      {/* ── Status Bar ── */}
      <StatusBar />
    </div>
  );
}

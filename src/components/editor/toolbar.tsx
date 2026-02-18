"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Save,
  Check,
  Layout,
  Loader2,
  Search,
  Menu,
  X,
} from "lucide-react";
import { useEditorStore } from "@/store/editor.store";
import { BottomSheet } from "@/components/ui/bottom-sheet";

const TEMPLATES = [
  { id: "ats-single", name: "ATS Single Column" },
  { id: "modern-two-col", name: "Modern Two Column" },
  { id: "compact-pro", name: "Compact Professional" },
];

interface ToolbarProps {
  onKeywordPanelToggle: () => void;
  showKeywordPanel: boolean;
}

export function Toolbar({
  onKeywordPanelToggle,
  showKeywordPanel,
}: ToolbarProps) {
  const {
    isSaving,
    hasUnsavedChanges,
    lastSavedAt,
    templateId,
    setTemplate,
    versionId,
  } = useEditorStore();
  const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const currentTemplate = TEMPLATES.find((t) => t.id === templateId);

  const handleExportPDF = async () => {
    if (!versionId || isExporting) return;

    setIsExporting(true);
    try {
      const response = await fetch(`/api/export/${versionId}`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to export PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Resume_${versionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
      setShowMobileMenu(false);
    }
  };

  return (
    <>
      <div className="h-14 bg-ink border-b-[3px] border-signal flex items-center justify-between px-4 sticky top-0 z-20 shrink-0 safe-area-top">
        {/* ── Left: Navigation + Template ── */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-paper/60 hover:text-paper transition-colors font-mono text-xs uppercase tracking-widest touch-target"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>

          <span className="w-px h-5 bg-paper/15 hidden sm:block" />

          {/* Template Selector - Desktop */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setShowTemplateDropdown(!showTemplateDropdown)}
              className="flex items-center gap-2 px-3 py-1.5 border border-paper/15 rounded-[2px] text-xs text-paper/70 hover:text-paper hover:border-paper/30 transition-colors cursor-pointer font-mono uppercase tracking-wider touch-target"
            >
              <Layout className="w-3.5 h-3.5" />
              <span>{currentTemplate?.name || "Template"}</span>
            </button>

            {showTemplateDropdown && (
              <div className="absolute top-full left-0 mt-1 w-52 bg-ink border border-paper/15 py-1 z-30">
                {TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => {
                      setTemplate(template.id);
                      setShowTemplateDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      template.id === templateId
                        ? "text-signal"
                        : "text-paper/60 hover:text-paper"
                    }`}
                  >
                    {template.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Save Status + Export (Desktop) ── */}
        <div className="hidden sm:flex items-center gap-4">
          <button
            onClick={onKeywordPanelToggle}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer border touch-target ${
              showKeywordPanel
                ? "bg-signal text-white border-signal"
                : "border-paper/15 text-paper/70 hover:text-paper hover:border-paper/30"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Keywords</span>
          </button>

          <span className="w-px h-5 bg-paper/15" />
          <div className="flex items-center gap-2 label-mono text-[11px]">
            {isSaving ? (
              <span className="flex items-center gap-1.5 text-paper/50">
                <Save className="w-3.5 h-3.5 animate-pulse" />
                SAVING
              </span>
            ) : hasUnsavedChanges ? (
              <span className="flex items-center gap-1.5 text-warning">
                <span className="w-1.5 h-1.5 bg-warning rounded-full" />
                UNSAVED
              </span>
            ) : lastSavedAt ? (
              <span className="flex items-center gap-1.5 text-success">
                <Check className="w-3.5 h-3.5" />
                SAVED
              </span>
            ) : null}
          </div>

          <button
            className="flex items-center gap-2 bg-paper text-ink px-4 py-1.5 rounded-[2px] text-xs font-mono uppercase tracking-wider hover:bg-signal hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer touch-target"
            onClick={handleExportPDF}
            disabled={isExporting || !versionId}
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                EXPORTING
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                PDF
              </>
            )}
          </button>
        </div>

        {/* ── Mobile: Menu Button ── */}
        <div className="flex sm:hidden items-center gap-3">
          {/* Save Status (Mobile) */}
          <div className="flex items-center gap-1.5">
            {isSaving ? (
              <Save className="w-4 h-4 text-paper/50 animate-pulse" />
            ) : hasUnsavedChanges ? (
              <span className="w-2 h-2 bg-warning rounded-full" />
            ) : lastSavedAt ? (
              <Check className="w-4 h-4 text-success" />
            ) : null}
          </div>

          <button
            onClick={() => setShowMobileMenu(true)}
            className="p-2 text-paper/70 hover:text-paper transition-colors touch-target"
            aria-label="Menu"
          >
            <Menu size={20} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet Menu */}
      <BottomSheet
        isOpen={showMobileMenu}
        onClose={() => setShowMobileMenu(false)}
        title="ACTIONS"
      >
        <div className="space-y-1">
          {/* Template Selection */}
          <div className="px-4 py-2">
            <p className="label-mono text-xs text-graphite mb-2">TEMPLATE</p>
            <div className="grid grid-cols-1 gap-1">
              {TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  onClick={() => {
                    setTemplate(template.id);
                    setShowMobileMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-[2px] text-sm transition-colors cursor-pointer ${
                    template.id === templateId
                      ? "bg-signal/10 text-signal border border-signal"
                      : "bg-ash/20 text-ink hover:bg-ash/30"
                  }`}
                >
                  {template.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-ash my-2" />

          {/* Actions */}
          <button
            onClick={() => {
              onKeywordPanelToggle();
              setShowMobileMenu(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 transition-colors cursor-pointer ${showKeywordPanel ? "text-signal" : "text-ink hover:bg-ash/30"}`}
          >
            <Search size={18} strokeWidth={1.5} />
            <span className="text-sm">Keywords</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={isExporting || !versionId}
            className="w-full flex items-center gap-3 px-4 py-3 text-ink hover:bg-ash/30 cursor-pointer disabled:opacity-40 transition-colors"
          >
            <Download size={18} strokeWidth={1.5} />
            <span className="text-sm">
              {isExporting ? "Exporting..." : "Export PDF"}
            </span>
          </button>
        </div>
      </BottomSheet>
    </>
  );
}

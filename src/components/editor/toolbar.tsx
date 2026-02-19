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
  Type,
  ChevronDown,
} from "lucide-react";
import { useEditorStore } from "@/store/editor.store";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import {
  FONT_OPTIONS,
  SIZE_PRESET_OPTIONS,
  type FontOption,
  type SizePreset,
} from "@/lib/template-styles";

const TEMPLATES = [
  { id: "ats-single", name: "ATS Single Column" },
  { id: "modern-two-col", name: "Modern Two Column" },
  { id: "compact-pro", name: "Compact Professional" },
  { id: "creative-portfolio", name: "Creative Portfolio" },
  { id: "executive-minimal", name: "Executive Minimal" },
  { id: "tech-modern", name: "Tech Modern" },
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
    content,
    updateStyle,
  } = useEditorStore();
  const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
  const [showFontDropdown, setShowFontDropdown] = useState(false);
  const [showSizeDropdown, setShowSizeDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const currentTemplate = TEMPLATES.find((t) => t.id === templateId);
  const currentFont = content?.style?.font || "times";
  const currentSizePreset = content?.style?.sizePreset || "standard";
  const currentFontLabel =
    FONT_OPTIONS.find((f) => f.value === currentFont)?.label ||
    "Times New Roman";
  const currentSizeLabel =
    SIZE_PRESET_OPTIONS.find((s) => s.value === currentSizePreset)?.label ||
    "Standard";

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

  const handleFontChange = (font: FontOption) => {
    updateStyle({ font });
    setShowFontDropdown(false);
  };

  const handleSizeChange = (sizePreset: SizePreset) => {
    updateStyle({ sizePreset });
    setShowSizeDropdown(false);
  };

  return (
    <>
      <div className="h-14 bg-ink border-b-[3px] border-signal flex items-center justify-between px-4 sticky top-0 z-20 shrink-0 safe-area-top">
        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-paper/60 hover:text-paper transition-colors font-mono text-xs uppercase tracking-widest touch-target"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>

          <span className="w-px h-5 bg-paper/15 hidden sm:block" />

          <div className="relative hidden sm:block">
            <button
              onClick={() => setShowTemplateDropdown(!showTemplateDropdown)}
              className="flex items-center gap-2 px-3 py-1.5 border border-paper/15 rounded-[2px] text-xs text-paper/70 hover:text-paper hover:border-paper/30 transition-colors cursor-pointer font-mono uppercase tracking-wider touch-target"
            >
              <Layout className="w-3.5 h-3.5" />
              <span className="max-w-[100px] truncate">
                {currentTemplate?.name || "Template"}
              </span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showTemplateDropdown && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowTemplateDropdown(false)}
                />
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
              </>
            )}
          </div>

          <span className="w-px h-5 bg-paper/15 hidden sm:block" />

          <div className="relative hidden sm:block">
            <button
              onClick={() => setShowFontDropdown(!showFontDropdown)}
              className="flex items-center gap-2 px-3 py-1.5 border border-paper/15 rounded-[2px] text-xs text-paper/70 hover:text-paper hover:border-paper/30 transition-colors cursor-pointer font-mono uppercase tracking-wider touch-target"
            >
              <Type className="w-3.5 h-3.5" />
              <span className="max-w-[80px] truncate">{currentFontLabel}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showFontDropdown && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowFontDropdown(false)}
                />
                <div className="absolute top-full left-0 mt-1 w-48 bg-ink border border-paper/15 py-1 z-30">
                  {FONT_OPTIONS.map((font) => (
                    <button
                      key={font.value}
                      onClick={() => handleFontChange(font.value)}
                      className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                        font.value === currentFont
                          ? "text-signal font-medium"
                          : "text-paper/60 hover:text-paper"
                      }`}
                      style={{ fontFamily: font.label }}
                    >
                      {font.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="relative hidden sm:block">
            <button
              onClick={() => setShowSizeDropdown(!showSizeDropdown)}
              className="flex items-center gap-2 px-3 py-1.5 border border-paper/15 rounded-[2px] text-xs text-paper/70 hover:text-paper hover:border-paper/30 transition-colors cursor-pointer font-mono uppercase tracking-wider touch-target"
            >
              <span>{currentSizeLabel}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showSizeDropdown && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowSizeDropdown(false)}
                />
                <div className="absolute top-full left-0 mt-1 w-48 bg-ink border border-paper/15 py-1 z-30">
                  {SIZE_PRESET_OPTIONS.map((size) => (
                    <button
                      key={size.value}
                      onClick={() => handleSizeChange(size.value)}
                      className={`w-full text-left px-4 py-2 transition-colors cursor-pointer ${
                        size.value === currentSizePreset
                          ? "text-signal"
                          : "text-paper/60 hover:text-paper"
                      }`}
                    >
                      <div className="text-xs font-mono uppercase">
                        {size.label}
                      </div>
                      <div className="text-[10px] text-paper/40 mt-0.5">
                        {size.description}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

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

        <div className="flex sm:hidden items-center gap-3">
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

      <BottomSheet
        isOpen={showMobileMenu}
        onClose={() => setShowMobileMenu(false)}
        title="ACTIONS"
      >
        <div className="space-y-1">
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

          <div className="px-4 py-2">
            <p className="label-mono text-xs text-graphite mb-2">FONT</p>
            <div className="grid grid-cols-2 gap-1">
              {FONT_OPTIONS.map((font) => (
                <button
                  key={font.value}
                  onClick={() => handleFontChange(font.value)}
                  className={`px-3 py-2 rounded-[2px] text-sm transition-colors cursor-pointer ${
                    font.value === currentFont
                      ? "bg-signal/10 text-signal border border-signal"
                      : "bg-ash/20 text-ink hover:bg-ash/30"
                  }`}
                  style={{ fontFamily: font.label }}
                >
                  {font.label}
                </button>
              ))}
            </div>
          </div>

          <div className="px-4 py-2">
            <p className="label-mono text-xs text-graphite mb-2">TEXT SIZE</p>
            <div className="grid grid-cols-3 gap-1">
              {SIZE_PRESET_OPTIONS.map((size) => (
                <button
                  key={size.value}
                  onClick={() => handleSizeChange(size.value)}
                  className={`px-3 py-2 rounded-[2px] text-sm transition-colors cursor-pointer ${
                    size.value === currentSizePreset
                      ? "bg-signal/10 text-signal border border-signal"
                      : "bg-ash/20 text-ink hover:bg-ash/30"
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-ash my-2" />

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

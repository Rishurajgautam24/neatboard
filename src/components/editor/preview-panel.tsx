"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useEditorStore } from "@/store/editor.store";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

export function PreviewPanel() {
  const { content, templateId, isLoading } = useEditorStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchPreview = useCallback(async () => {
    if (!content || !templateId) return;

    try {
      setPreviewError(null);
      const response = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, templateId }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate preview");
      }

      const html = await response.text();
      setPreviewHtml(html);
    } catch (err) {
      setPreviewError("Preview unavailable");
    }
  }, [content, templateId]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchPreview, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchPreview]);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 2));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleResetZoom = () => setZoom(1);

  if (isLoading) {
    return (
      <div className="h-full bg-ink flex items-center justify-center">
        <div className="label-mono text-xs text-paper/40 animate-pulse">
          LOADING PREVIEW...
        </div>
      </div>
    );
  }

  if (previewError) {
    return (
      <div className="h-full bg-ink flex items-center justify-center">
        <p className="text-paper/40 label-mono text-xs">
          {previewError.toUpperCase()}
        </p>
      </div>
    );
  }

  return (
    <div className="h-full bg-ink flex flex-col">
      {/* Mobile Zoom Controls */}
      <div className="lg:hidden flex items-center justify-center gap-2 py-2 border-b border-paper/10 bg-ink">
        <button
          onClick={handleZoomOut}
          disabled={zoom <= 0.5}
          className="p-2 text-paper/50 hover:text-paper disabled:opacity-30 transition-colors touch-target"
          aria-label="Zoom out"
        >
          <ZoomOut size={18} strokeWidth={1.5} />
        </button>
        <span className="text-paper/50 text-xs font-mono min-w-[3rem] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          disabled={zoom >= 2}
          className="p-2 text-paper/50 hover:text-paper disabled:opacity-30 transition-colors touch-target"
          aria-label="Zoom in"
        >
          <ZoomIn size={18} strokeWidth={1.5} />
        </button>
        <button
          onClick={handleResetZoom}
          className="p-2 text-paper/50 hover:text-paper transition-colors touch-target"
          aria-label="Reset zoom"
        >
          <Maximize2 size={18} strokeWidth={1.5} />
        </button>
      </div>

      {/* Preview Container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto flex items-start justify-center p-4 sm:p-6"
      >
        <div
          className="bg-white shadow-2xl origin-top transition-transform duration-200"
          style={{
            width: "210mm",
            minHeight: "297mm",
            transform: `scale(${zoom})`,
            transformOrigin: "top center",
          }}
        >
          {previewHtml ? (
            <iframe
              ref={iframeRef}
              srcDoc={previewHtml}
              title="Resume Preview"
              className="w-full border-none"
              style={{ minHeight: "297mm", height: "100%" }}
              sandbox="allow-same-origin"
            />
          ) : (
            <div className="flex items-center justify-center h-full min-h-[297mm]">
              <div className="label-mono text-xs text-graphite animate-pulse">
                GENERATING PREVIEW...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

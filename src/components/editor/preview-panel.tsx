"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useEditorStore } from "@/store/editor.store";
import { ZoomIn, ZoomOut, Maximize2, AlertCircle } from "lucide-react";
import { PAGE, mmToPx } from "@/lib/template-styles";

export function PreviewPanel() {
  const { content, templateId, isLoading } = useEditorStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [contentHeight, setContentHeight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const a4WidthPx = mmToPx(PAGE.width);
  const a4HeightPx = mmToPx(PAGE.height);
  const contentHeightPx = mmToPx(PAGE.contentHeight);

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

  useEffect(() => {
    const checkContentHeight = () => {
      if (iframeRef.current?.contentDocument?.body) {
        const height = iframeRef.current.contentDocument.body.scrollHeight;
        setContentHeight(height);
        const pages = Math.ceil(height / contentHeightPx);
        setPageCount(Math.max(1, pages));
      }
    };

    const iframe = iframeRef.current;
    if (iframe) {
      iframe.addEventListener("load", checkContentHeight);
    }

    return () => {
      if (iframe) {
        iframe.removeEventListener("load", checkContentHeight);
      }
    };
  }, [previewHtml, contentHeightPx]);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 2));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleResetZoom = () => setZoom(1);

  const getPageCountColor = () => {
    if (pageCount === 1) return "text-green-500";
    if (pageCount === 2) return "text-yellow-500";
    return "text-red-500";
  };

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
      <div className="flex items-center justify-between px-4 py-2 border-b border-paper/10 bg-ink">
        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomOut}
            disabled={zoom <= 0.5}
            className="p-1.5 text-paper/50 hover:text-paper disabled:opacity-30 transition-colors"
            aria-label="Zoom out"
          >
            <ZoomOut size={16} strokeWidth={1.5} />
          </button>
          <span className="text-paper/50 text-xs font-mono min-w-[3rem] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={zoom >= 2}
            className="p-1.5 text-paper/50 hover:text-paper disabled:opacity-30 transition-colors"
            aria-label="Zoom in"
          >
            <ZoomIn size={16} strokeWidth={1.5} />
          </button>
          <button
            onClick={handleResetZoom}
            className="p-1.5 text-paper/50 hover:text-paper transition-colors"
            aria-label="Reset zoom"
          >
            <Maximize2 size={16} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-paper/40 text-xs font-mono">
            A4 (210×297mm)
          </span>
          <div
            className={`flex items-center gap-1 text-xs font-mono ${getPageCountColor()}`}
          >
            <span>
              {pageCount} page{pageCount > 1 ? "s" : ""}
            </span>
            {pageCount > 2 && (
              <AlertCircle size={14} className="animate-pulse" />
            )}
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-auto flex items-start justify-center p-4 sm:p-6"
      >
        <div
          className="bg-white shadow-2xl relative"
          style={{
            width: a4WidthPx,
            minHeight: a4HeightPx,
            transform: `scale(${zoom})`,
            transformOrigin: "top center",
          }}
        >
          {previewHtml ? (
            <>
              <iframe
                ref={iframeRef}
                srcDoc={previewHtml}
                title="Resume Preview"
                className="w-full border-none"
                style={{ minHeight: a4HeightPx, height: "100%" }}
                sandbox="allow-same-origin"
              />
              {pageCount > 1 && (
                <>
                  {Array.from({ length: pageCount - 1 }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute left-0 right-0 border-t-2 border-dashed border-red-400/50 pointer-events-none"
                      style={{
                        top:
                          (i + 1) * contentHeightPx + mmToPx(PAGE.paddingTop),
                      }}
                    >
                      <span className="absolute -top-5 left-2 text-[10px] text-red-400 bg-white px-1 font-mono">
                        Page {i + 2} starts here
                      </span>
                    </div>
                  ))}
                </>
              )}
            </>
          ) : (
            <div
              className="flex items-center justify-center"
              style={{ height: a4HeightPx }}
            >
              <div className="label-mono text-xs text-graphite animate-pulse">
                GENERATING PREVIEW...
              </div>
            </div>
          )}
        </div>
      </div>

      {pageCount > 2 && (
        <div className="px-4 py-2 bg-yellow-500/10 border-t border-yellow-500/20">
          <p className="text-yellow-500 text-xs font-mono flex items-center gap-2">
            <AlertCircle size={14} />
            Consider condensing content for better readability ({pageCount}{" "}
            pages may be too long)
          </p>
        </div>
      )}
    </div>
  );
}

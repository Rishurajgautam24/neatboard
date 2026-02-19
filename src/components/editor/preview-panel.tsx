"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useEditorStore } from "@/store/editor.store";
import { ZoomIn, ZoomOut, Maximize2, AlertCircle } from "lucide-react";
import { PAGE, mmToPx } from "@/lib/template-styles";

export function PreviewPanel() {
  const { content, templateId, isLoading, keywordResults, showHighlights } =
    useEditorStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [userZoom, setUserZoom] = useState(1);
  const [baseScale, setBaseScale] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [contentHeight, setContentHeight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const a4WidthPx = mmToPx(PAGE.width);
  const a4HeightPx = mmToPx(PAGE.height);
  // A4 content area (excluding margins)
  const a4ContentHeightPx = mmToPx(
    PAGE.height - PAGE.paddingTop - PAGE.paddingBottom,
  );

  // Compute base scale so A4 fits within container width
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const computeScale = () => {
      const padding = 32; // 16px padding on each side
      const availableWidth = container.clientWidth - padding;
      const scale = Math.min(1, availableWidth / a4WidthPx);
      setBaseScale(scale);
    };

    computeScale();

    const observer = new ResizeObserver(computeScale);
    observer.observe(container);
    return () => observer.disconnect();
  }, [a4WidthPx]);

  const effectiveZoom = baseScale * userZoom;

  const fetchPreview = useCallback(async () => {
    if (!content || !templateId) return;

    try {
      setPreviewError(null);

      const matchedKeywords =
        keywordResults && showHighlights
          ? keywordResults.matchedKeywords.map((k) => k.keyword)
          : [];

      const response = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          templateId,
          highlightKeywords: matchedKeywords,
          showHighlights: showHighlights && matchedKeywords.length > 0,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate preview");
      }

      const html = await response.text();
      setPreviewHtml(html);
    } catch (err) {
      setPreviewError("Preview unavailable");
    }
  }, [content, templateId, keywordResults, showHighlights]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchPreview, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchPreview]);

  useEffect(() => {
    const getContentHeight = () => {
      if (!iframeRef.current?.contentDocument?.body) return 0;

      const body = iframeRef.current.contentDocument.body;
      const lastElement = body.lastElementChild;

      if (lastElement) {
        // Use getBoundingClientRect for accurate measurement
        const rect = lastElement.getBoundingClientRect();
        // Add bottom padding to account for page margins
        return rect.bottom + mmToPx(PAGE.paddingBottom);
      }

      return body.scrollHeight;
    };

    let lastHeight = 0;
    let stableCount = 0;
    let rafId: number;
    const MAX_ATTEMPTS = 30; // ~0.5s at 60fps
    let attempts = 0;

    const pollHeight = () => {
      const currentHeight = getContentHeight();

      if (currentHeight > 0) {
        if (Math.abs(currentHeight - lastHeight) < 1) {
          stableCount++;
          if (stableCount >= 3 || attempts >= MAX_ATTEMPTS) {
            // Height is stable, update state
            setContentHeight(currentHeight);
            const pages = Math.max(
              1,
              Math.ceil(currentHeight / a4ContentHeightPx),
            );
            setPageCount(pages);
            return;
          }
        } else {
          stableCount = 0;
          lastHeight = currentHeight;
        }
      }

      attempts++;
      if (attempts < MAX_ATTEMPTS) {
        rafId = requestAnimationFrame(pollHeight);
      } else {
        // Max attempts reached, use current height
        const finalHeight = getContentHeight() || lastHeight;
        setContentHeight(finalHeight);
        const pages = Math.max(1, Math.ceil(finalHeight / a4ContentHeightPx));
        setPageCount(pages);
      }
    };

    // Start polling after a short delay to allow initial render
    const startPolling = setTimeout(() => {
      pollHeight();
    }, 100);

    const handleLoad = () => {
      setTimeout(pollHeight, 50);
    };

    const iframe = iframeRef.current;
    if (iframe) {
      iframe.addEventListener("load", handleLoad);
    }

    return () => {
      clearTimeout(startPolling);
      cancelAnimationFrame(rafId);
      if (iframe) {
        iframe.removeEventListener("load", handleLoad);
      }
    };
  }, [previewHtml, a4ContentHeightPx]);

  const handleZoomIn = () => setUserZoom((z) => Math.min(z + 0.25, 2));
  const handleZoomOut = () => setUserZoom((z) => Math.max(z - 0.25, 0.5));
  const handleResetZoom = () => setUserZoom(1);

  const getPageCountColor = () => {
    if (pageCount === 1) return "text-green-500";
    if (pageCount === 2) return "text-yellow-500";
    return "text-red-500";
  };

  // Calculate page break positions
  // Page breaks occur at multiples of a4ContentHeightPx, offset by top padding
  const getPageBreakPosition = (pageIndex: number) => {
    // Page 2 starts at: top padding + content height of page 1
    // Page 3 starts at: top padding + content height of page 1 + 2
    return mmToPx(PAGE.paddingTop) + (pageIndex + 1) * a4ContentHeightPx;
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
            disabled={userZoom <= 0.5}
            className="p-1.5 text-paper/50 hover:text-paper disabled:opacity-30 transition-colors"
            aria-label="Zoom out"
          >
            <ZoomOut size={16} strokeWidth={1.5} />
          </button>
          <span className="text-paper/50 text-xs font-mono min-w-[3rem] text-center">
            {Math.round(effectiveZoom * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={userZoom >= 2}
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
        className="flex-1 overflow-auto p-4 flex justify-center"
      >
        {previewHtml ? (
          <div
            className="bg-white shadow-2xl relative overflow-hidden"
            style={{
              width: a4WidthPx * effectiveZoom,
              minHeight: a4HeightPx * effectiveZoom,
              flexShrink: 0,
            }}
          >
            <iframe
              ref={iframeRef}
              srcDoc={previewHtml}
              title="Resume Preview"
              className="border-none"
              style={{
                width: a4WidthPx,
                height: a4HeightPx,
                transform: `scale(${effectiveZoom})`,
                transformOrigin: "top left",
              }}
              sandbox="allow-same-origin allow-popups"
            />
            {pageCount > 1 && (
              <>
                {Array.from({ length: pageCount - 1 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute left-0 right-0 border-t-2 border-dashed border-red-400/50 pointer-events-none z-10"
                    style={{
                      top: getPageBreakPosition(i) * effectiveZoom,
                    }}
                  >
                    <span className="absolute -top-5 left-2 text-[10px] text-red-400 bg-white px-1 font-mono shadow-sm">
                      Page {i + 2} starts here
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        ) : (
          <div
            className="bg-white shadow-2xl flex items-center justify-center"
            style={{
              width: a4WidthPx * effectiveZoom,
              height: a4HeightPx * effectiveZoom,
            }}
          >
            <div className="label-mono text-xs text-graphite animate-pulse">
              GENERATING PREVIEW...
            </div>
          </div>
        )}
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

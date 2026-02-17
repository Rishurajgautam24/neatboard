"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useEditorStore } from "@/store/editor.store";

export function PreviewPanel() {
  const { content, templateId, isLoading } = useEditorStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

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

  // Debounced preview update on content/template change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchPreview, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchPreview]);

  if (isLoading) {
    return (
      <div className="h-full bg-ink flex items-center justify-center">
        <div className="label-mono text-xs text-paper/40 animate-pulse">LOADING PREVIEW...</div>
      </div>
    );
  }

  if (previewError) {
    return (
      <div className="h-full bg-ink flex items-center justify-center">
        <p className="text-paper/40 label-mono text-xs">{previewError.toUpperCase()}</p>
      </div>
    );
  }

  return (
    <div className="h-full bg-ink overflow-auto flex items-start justify-center p-6">
      <div className="bg-white shadow-2xl" style={{ width: "210mm", minHeight: "297mm" }}>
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
            <div className="label-mono text-xs text-graphite animate-pulse">GENERATING PREVIEW...</div>
          </div>
        )}
      </div>
    </div>
  );
}

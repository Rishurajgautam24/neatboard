"use client";

import React, { useRef, useCallback } from "react";
import { Bold, Italic } from "lucide-react";

interface RichTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  disabled?: boolean;
}

export function RichTextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
  className = "",
  disabled = false,
}: RichTextAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wrapSelection = useCallback(
    (wrapper: string) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = value.substring(start, end);

      if (selectedText) {
        const newValue =
          value.substring(0, start) +
          wrapper +
          selectedText +
          wrapper +
          value.substring(end);
        onChange(newValue);

        setTimeout(() => {
          textarea.setSelectionRange(
            start + wrapper.length,
            end + wrapper.length,
          );
          textarea.focus();
        }, 0);
      } else {
        const cursorPos = textarea.selectionStart;
        const newValue =
          value.substring(0, cursorPos) +
          wrapper +
          wrapper +
          value.substring(cursorPos);
        onChange(newValue);

        setTimeout(() => {
          textarea.setSelectionRange(
            cursorPos + wrapper.length,
            cursorPos + wrapper.length,
          );
          textarea.focus();
        }, 0);
      }
    },
    [value, onChange],
  );

  const handleBold = useCallback(() => {
    wrapSelection("**");
  }, [wrapSelection]);

  const handleItalic = useCallback(() => {
    wrapSelection("*");
  }, [wrapSelection]);

  return (
    <div className={`rich-text-area ${className}`}>
      <div className="flex items-center gap-0.5 mb-1 border border-ash border-b-0 bg-cream/30">
        <button
          type="button"
          onClick={handleBold}
          disabled={disabled}
          className="p-1.5 text-graphite hover:text-ink hover:bg-ash/20 disabled:opacity-40 transition-colors"
          title="Bold (Ctrl+B)"
        >
          <Bold size={14} strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={handleItalic}
          disabled={disabled}
          className="p-1.5 text-graphite hover:text-ink hover:bg-ash/20 disabled:opacity-40 transition-colors"
          title="Italic (Ctrl+I)"
        >
          <Italic size={14} strokeWidth={2} />
        </button>
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className="w-full px-3 py-2 border border-ash bg-transparent text-sm text-ink placeholder:text-graphite/50 focus:outline-none focus:border-signal transition-colors resize-none"
      />
    </div>
  );
}

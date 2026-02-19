"use client";

import { useEditorStore } from "@/store/editor.store";
import { ItemEditor, createEmptyItem } from "./item-editor";
import {
  Eye,
  EyeOff,
  Trash2,
  Plus,
  GripVertical,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SectionEditorProps {
  sectionId: string;
  sectionIndex: number;
  totalSections: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export function SectionEditor({
  sectionId,
  sectionIndex,
  totalSections,
  onMoveUp,
  onMoveDown,
}: SectionEditorProps) {
  const { content, updateSection, removeSection, addItem } = useEditorStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sectionId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  if (!content) return null;

  const section = content.sections.find((s) => s.id === sectionId);
  if (!section) return null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      id={`section-${sectionId}`}
      className={`border-t border-ash pt-6 pb-4 ${isDragging ? "bg-cream" : ""}`}
    >
      {/* ── Section Header (sticky) ── */}
      <div className="flex items-center justify-between mb-4 sticky top-0 bg-paper z-10 pb-2">
        <div className="flex items-center gap-2 flex-1">
          {/* Drag Handle */}
          <button
            {...attributes}
            {...listeners}
            className="p-1 text-graphite/50 hover:text-graphite cursor-grab active:cursor-grabbing transition-colors touch-none"
            aria-label="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={section.title}
            onChange={(e) =>
              updateSection(sectionId, { title: e.target.value })
            }
            className="font-display text-lg font-bold uppercase tracking-tight text-ink bg-transparent border-b border-transparent focus:border-b-signal focus:outline-none px-0 transition-colors"
          />
          <span className="label-mono text-graphite">({section.type})</span>
        </div>

        <div className="flex items-center gap-0.5">
          {/* Move Up/Down Buttons */}
          <button
            onClick={onMoveUp}
            disabled={sectionIndex === 0}
            className="p-1.5 text-graphite hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title="Move up"
            aria-label="Move section up"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            onClick={onMoveDown}
            disabled={sectionIndex === totalSections - 1}
            className="p-1.5 text-graphite hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title="Move down"
            aria-label="Move section down"
          >
            <ChevronDown className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-ash mx-1" />

          <button
            onClick={() =>
              updateSection(sectionId, { visible: !section.visible })
            }
            className="p-2 text-graphite hover:text-ink transition-colors cursor-pointer"
            title={section.visible ? "Hide section" : "Show section"}
            aria-label={section.visible ? "Hide section" : "Show section"}
          >
            {section.visible ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => removeSection(sectionId)}
            className="p-2 text-graphite hover:text-danger transition-colors cursor-pointer"
            title="Remove section"
            aria-label="Remove section"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Items ── */}
      <div className="space-y-3">
        {section.items.map((item) => (
          <ItemEditor key={item.id} sectionId={sectionId} item={item} />
        ))}
      </div>

      {/* ── Add Item ── */}
      <button
        onClick={() => addItem(sectionId, createEmptyItem(section.type))}
        className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 text-xs border border-dashed border-ash text-graphite hover:border-signal hover:text-signal transition-colors cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        <span className="label-mono">
          ADD {section.type === "skills" ? "CATEGORY" : "ENTRY"}
        </span>
      </button>
    </div>
  );
}

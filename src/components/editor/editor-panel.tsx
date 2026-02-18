"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/editor.store";
import { PersonalInfoEditor } from "./personal-editor";
import { SectionEditor } from "./section-editor";
import { Plus } from "lucide-react";

const SECTION_TYPES = [
  { type: "experience", label: "Experience", defaultTitle: "Experience" },
  { type: "education", label: "Education", defaultTitle: "Education" },
  { type: "skills", label: "Skills", defaultTitle: "Skills" },
  { type: "projects", label: "Projects", defaultTitle: "Projects" },
  {
    type: "certifications",
    label: "Certifications",
    defaultTitle: "Certifications",
  },
  { type: "custom", label: "Custom Section", defaultTitle: "Custom" },
];

export function EditorPanel() {
  const { content, addSection, isLoading } = useEditorStore();
  const [showAddSection, setShowAddSection] = useState(false);

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 space-y-6">
        {/* Skeleton loading */}
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="border-t border-ash pt-6 animate-pulse"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="h-4 w-40 bg-ash/60 mb-4" />
            <div className="space-y-3">
              <div className="h-10 bg-ash/40" />
              <div className="h-10 bg-ash/40" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!content) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-graphite label-mono text-sm">
          FAILED TO LOAD RESUME CONTENT
        </p>
      </div>
    );
  }

  const handleAddSection = (type: string, title: string) => {
    addSection(type, title);
    setShowAddSection(false);
  };

  return (
    <div className="p-4 sm:p-6 pb-20 lg:pb-6">
      <PersonalInfoEditor />

      {content.sections.map((section) => (
        <SectionEditor key={section.id} sectionId={section.id} />
      ))}

      {/* ── Add Section ── */}
      <div className="relative mt-6">
        <button
          onClick={() => setShowAddSection(!showAddSection)}
          className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-ash text-graphite hover:border-signal hover:text-signal transition-colors cursor-pointer touch-target"
        >
          <Plus className="w-4 h-4" />
          <span className="label-mono text-xs">ADD SECTION</span>
        </button>

        {showAddSection && (
          <div className="absolute left-0 right-0 top-full mt-1 bg-paper border border-ash py-1 z-30 shadow-lg">
            {SECTION_TYPES.map((sectionType) => (
              <button
                key={sectionType.type}
                onClick={() =>
                  handleAddSection(sectionType.type, sectionType.defaultTitle)
                }
                className="w-full px-4 py-3 text-left hover:bg-ash/30 label-mono text-xs uppercase tracking-wider text-ink cursor-pointer transition-colors touch-target"
              >
                {sectionType.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

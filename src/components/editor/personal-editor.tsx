"use client";

import { useEditorStore } from "@/store/editor.store";
import { Plus, Trash2 } from "lucide-react";

export function PersonalInfoEditor() {
  const { content, updatePersonal, addPersonalLink, removePersonalLink, updatePersonalLink } = useEditorStore();

  if (!content) return null;

  const { personal } = content;

  return (
    <div id="section-personal" className="border-b border-ash pb-6 mb-0">
      <h3 className="label-mono text-sm text-ink mb-5">PERSONAL INFORMATION</h3>

      <div className="space-y-5">
        {/* Full Name */}
        <div>
          <label className="label-mono block mb-1">FULL NAME</label>
          <input
            type="text"
            value={personal.name}
            onChange={(e) => updatePersonal("name", e.target.value)}
            className="input-ruled w-full"
            placeholder="John Doe"
          />
        </div>

        {/* Email + Phone */}
        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="label-mono block mb-1">EMAIL</label>
            <input
              type="email"
              value={personal.email}
              onChange={(e) => updatePersonal("email", e.target.value)}
              className="input-ruled w-full"
              placeholder="john@example.com"
            />
          </div>
          <div>
            <label className="label-mono block mb-1">PHONE</label>
            <input
              type="tel"
              value={personal.phone}
              onChange={(e) => updatePersonal("phone", e.target.value)}
              className="input-ruled w-full"
              placeholder="+1 (555) 123-4567"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="label-mono block mb-1">LOCATION</label>
          <input
            type="text"
            value={personal.location}
            onChange={(e) => updatePersonal("location", e.target.value)}
            className="input-ruled w-full"
            placeholder="San Francisco, CA"
          />
        </div>

        {/* Summary */}
        <div>
          <label className="label-mono block mb-1">PROFESSIONAL SUMMARY</label>
          <textarea
            value={personal.summary}
            onChange={(e) => updatePersonal("summary", e.target.value)}
            rows={3}
            className="input-ruled w-full resize-y min-h-[80px]"
            placeholder="Brief summary of your professional background..."
          />
        </div>

        {/* Links */}
        <div>
          <label className="label-mono block mb-2">LINKS</label>
          <div className="space-y-2">
            {personal.links.map((link) => (
              <div key={link.id} className="flex gap-3">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => updatePersonalLink(link.id, "label", e.target.value)}
                  placeholder="Label (e.g., LinkedIn)"
                  className="input-ruled flex-1"
                />
                <input
                  type="url"
                  value={link.url}
                  onChange={(e) => updatePersonalLink(link.id, "url", e.target.value)}
                  placeholder="https://..."
                  className="input-ruled flex-1"
                />
                <button
                  onClick={() => removePersonalLink(link.id)}
                  className="p-2 text-graphite hover:text-danger transition-colors cursor-pointer"
                  aria-label="Remove link"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={() => addPersonalLink("", "")}
            className="mt-3 flex items-center gap-1.5 label-mono text-xs text-graphite hover:text-signal transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            ADD LINK
          </button>
        </div>
      </div>
    </div>
  );
}

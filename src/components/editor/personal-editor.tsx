"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/editor.store";
import { Plus, Trash2 } from "lucide-react";
import { RichTextArea } from "@/components/ui/rich-textarea";

/** Simple email regex for on-blur validation */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function PersonalInfoEditor() {
  const {
    content,
    updatePersonal,
    addPersonalLink,
    removePersonalLink,
    updatePersonalLink,
  } = useEditorStore();
  const [emailError, setEmailError] = useState("");
  const [urlErrors, setUrlErrors] = useState<Record<string, string>>({});

  if (!content) return null;

  const { personal } = content;

  const handlePhoneChange = (value: string) => {
    // Strip non-digit characters, limit to 10 digits
    const digits = value.replace(/\D/g, "").slice(0, 10);
    updatePersonal("phone", digits);
  };

  const handleEmailBlur = () => {
    if (personal.email && !EMAIL_REGEX.test(personal.email)) {
      setEmailError("Invalid email format");
    } else {
      setEmailError("");
    }
  };

  const handleUrlBlur = (linkId: string, url: string) => {
    if (url && !url.startsWith("http://") && !url.startsWith("https://")) {
      setUrlErrors((prev) => ({
        ...prev,
        [linkId]: "URL must start with http:// or https://",
      }));
    } else {
      setUrlErrors((prev) => {
        const next = { ...prev };
        delete next[linkId];
        return next;
      });
    }
  };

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
              onChange={(e) => {
                updatePersonal("email", e.target.value);
                if (emailError) setEmailError("");
              }}
              onBlur={handleEmailBlur}
              className={`input-ruled w-full ${emailError ? "border-b-danger" : ""}`}
              placeholder="john@example.com"
            />
            {emailError && (
              <p className="mt-1 text-xs text-danger">{emailError}</p>
            )}
          </div>
          <div>
            <label className="label-mono block mb-1">
              PHONE
              <span className="text-graphite/50 ml-2 font-normal">
                {personal.phone.length}/10
              </span>
            </label>
            <input
              type="tel"
              value={personal.phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              maxLength={10}
              inputMode="numeric"
              className="input-ruled w-full"
              placeholder="9876543210"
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
          <RichTextArea
            value={personal.summary}
            onChange={(value) => updatePersonal("summary", value)}
            rows={3}
            placeholder="Brief summary of your professional background..."
          />
        </div>

        {/* Links */}
        <div>
          <label className="label-mono block mb-2">LINKS</label>
          <div className="space-y-2">
            {personal.links.map((link) => (
              <div key={link.id}>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) =>
                      updatePersonalLink(link.id, "label", e.target.value)
                    }
                    placeholder="Label (e.g., LinkedIn)"
                    className="input-ruled flex-1"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) => {
                      updatePersonalLink(link.id, "url", e.target.value);
                      if (urlErrors[link.id]) {
                        setUrlErrors((prev) => {
                          const next = { ...prev };
                          delete next[link.id];
                          return next;
                        });
                      }
                    }}
                    onBlur={() => handleUrlBlur(link.id, link.url)}
                    placeholder="https://..."
                    className={`input-ruled flex-1 ${urlErrors[link.id] ? "border-b-danger" : ""}`}
                  />
                  <button
                    onClick={() => removePersonalLink(link.id)}
                    className="p-2 text-graphite hover:text-danger transition-colors cursor-pointer"
                    aria-label="Remove link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {urlErrors[link.id] && (
                  <p className="mt-1 text-xs text-danger pl-0">
                    {urlErrors[link.id]}
                  </p>
                )}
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

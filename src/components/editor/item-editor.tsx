"use client";

import { useEditorStore } from "@/store/editor.store";
import type { SectionItem } from "@/types/resume";
import { generateId } from "@/lib/id";
import { Trash2, Plus } from "lucide-react";
import { MonthYearPicker } from "@/components/editor/date-picker";
import { RichTextArea } from "@/components/ui/rich-textarea";

interface ItemEditorProps {
  sectionId: string;
  item: SectionItem;
}

export function ItemEditor({ sectionId, item }: ItemEditorProps) {
  const { updateItem, removeItem } = useEditorStore();

  const updateField = (field: string, value: any) => {
    updateItem(sectionId, item.id, { [field]: value });
  };

  switch (item.type) {
    case "experience":
      return (
        <div className="border border-ash p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">ROLE</label>
              <input
                type="text"
                value={item.role}
                onChange={(e) => updateField("role", e.target.value)}
                placeholder="Role/Title"
                className="input-ruled w-full"
              />
            </div>
            <div>
              <label className="label-mono block mb-1">COMPANY</label>
              <input
                type="text"
                value={item.company}
                onChange={(e) => updateField("company", e.target.value)}
                placeholder="Company"
                className="input-ruled w-full"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">LOCATION</label>
              <input
                type="text"
                value={item.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Location"
                className="input-ruled w-full"
              />
            </div>
            <div>
              <label className="label-mono block mb-1">START</label>
              <MonthYearPicker
                value={item.startDate}
                onChange={(v) => updateField("startDate", v)}
              />
            </div>
            <div>
              <label className="label-mono block mb-1">END</label>
              <MonthYearPicker
                value={item.endDate}
                onChange={(v) => updateField("endDate", v)}
                showPresent
              />
            </div>
          </div>
          <BulletEditor
            bullets={item.bullets}
            onChange={(bullets) => updateField("bullets", bullets)}
          />
          <RemoveButton onClick={() => removeItem(sectionId, item.id)} />
        </div>
      );

    case "education":
      return (
        <div className="border border-ash p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">DEGREE</label>
              <input
                type="text"
                value={item.degree}
                onChange={(e) => updateField("degree", e.target.value)}
                placeholder="Degree"
                className="input-ruled w-full"
              />
            </div>
            <div>
              <label className="label-mono block mb-1">INSTITUTION</label>
              <input
                type="text"
                value={item.institution}
                onChange={(e) => updateField("institution", e.target.value)}
                placeholder="Institution"
                className="input-ruled w-full"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-mono block mb-1">LOCATION</label>
              <input
                type="text"
                value={item.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Location"
                className="input-ruled w-full"
              />
            </div>
            <div>
              <label className="label-mono block mb-1">START</label>
              <MonthYearPicker
                value={item.startDate}
                onChange={(v) => updateField("startDate", v)}
              />
            </div>
            <div>
              <label className="label-mono block mb-1">END</label>
              <MonthYearPicker
                value={item.endDate}
                onChange={(v) => updateField("endDate", v)}
                showPresent
              />
            </div>
          </div>
          {item.gpa !== undefined && (
            <div className="w-32">
              <label className="label-mono block mb-1">GPA</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.gpa}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^0-9.]/g, "").slice(0, 4);
                  updateField("gpa", v);
                }}
                placeholder="3.8"
                className="input-ruled w-full"
              />
            </div>
          )}
          <BulletEditor
            bullets={item.bullets}
            onChange={(bullets) => updateField("bullets", bullets)}
          />
          <RemoveButton onClick={() => removeItem(sectionId, item.id)} />
        </div>
      );

    case "skills":
      return (
        <div className="border border-ash p-5 space-y-4">
          <div>
            <label className="label-mono block mb-1">CATEGORY</label>
            <input
              type="text"
              value={item.category}
              onChange={(e) => updateField("category", e.target.value)}
              placeholder="e.g., Programming Languages"
              className="input-ruled w-full"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {item.skills.map((skill, index) => (
              <div
                key={index}
                className="flex items-center gap-1 bg-ash/40 text-ink border border-ash rounded-[2px] px-3 py-1 text-sm hover:border-signal transition-colors"
              >
                <input
                  type="text"
                  value={skill}
                  onChange={(e) => {
                    const newSkills = [...item.skills];
                    newSkills[index] = e.target.value;
                    updateField("skills", newSkills);
                  }}
                  className="bg-transparent border-none focus:outline-none w-24 text-sm"
                />
                <button
                  onClick={() => {
                    const newSkills = item.skills.filter((_, i) => i !== index);
                    updateField("skills", newSkills);
                  }}
                  className="text-graphite hover:text-danger cursor-pointer transition-colors"
                  aria-label={`Remove ${skill}`}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={() => updateField("skills", [...item.skills, ""])}
              className="flex items-center gap-1 text-xs label-mono text-graphite hover:text-signal border border-dashed border-ash hover:border-signal rounded-[2px] px-3 py-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3 h-3" />
              ADD
            </button>
          </div>
          <RemoveButton onClick={() => removeItem(sectionId, item.id)} />
        </div>
      );

    case "projects":
      return (
        <div className="border border-ash p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">PROJECT NAME</label>
              <input
                type="text"
                value={(item as any).name}
                onChange={(e) =>
                  updateItem(sectionId, item.id, { name: e.target.value })
                }
                placeholder="Project Name"
                className="input-ruled w-full"
              />
            </div>
            <div>
              <label className="label-mono block mb-1">URL</label>
              <input
                type="url"
                value={(item as any).url || ""}
                onChange={(e) =>
                  updateItem(sectionId, item.id, { url: e.target.value })
                }
                placeholder="Project URL (optional)"
                className="input-ruled w-full"
              />
            </div>
          </div>
          <div>
            <label className="label-mono block mb-1">DESCRIPTION</label>
            <textarea
              value={(item as any).description}
              onChange={(e) =>
                updateItem(sectionId, item.id, { description: e.target.value })
              }
              placeholder="Project description..."
              rows={2}
              className="input-ruled w-full resize-y"
            />
          </div>
          <div>
            <label className="label-mono block mb-1">TECH STACK</label>
            <div className="flex flex-wrap gap-2">
              {((item as any).techStack || []).map(
                (tech: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-center gap-1 bg-ash/40 text-ink border border-ash rounded-[2px] px-3 py-1 text-sm hover:border-signal transition-colors"
                  >
                    <input
                      type="text"
                      value={tech}
                      onChange={(e) => {
                        const newTech = [...(item as any).techStack];
                        newTech[index] = e.target.value;
                        updateItem(sectionId, item.id, { techStack: newTech });
                      }}
                      className="bg-transparent border-none focus:outline-none w-20 text-sm"
                    />
                    <button
                      onClick={() => {
                        const newTech = (item as any).techStack.filter(
                          (_: any, i: number) => i !== index,
                        );
                        updateItem(sectionId, item.id, { techStack: newTech });
                      }}
                      className="text-graphite hover:text-danger cursor-pointer transition-colors"
                      aria-label={`Remove ${tech}`}
                    >
                      ×
                    </button>
                  </div>
                ),
              )}
              <button
                onClick={() =>
                  updateItem(sectionId, item.id, {
                    techStack: [...((item as any).techStack || []), ""],
                  })
                }
                className="flex items-center gap-1 text-xs label-mono text-graphite hover:text-signal border border-dashed border-ash hover:border-signal rounded-[2px] px-3 py-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3 h-3" />
                ADD
              </button>
            </div>
          </div>
          <BulletEditor
            bullets={(item as any).bullets || []}
            onChange={(bullets) => updateItem(sectionId, item.id, { bullets })}
          />
          <RemoveButton onClick={() => removeItem(sectionId, item.id)} />
        </div>
      );

    case "certifications":
      return (
        <div className="border border-ash p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">CERTIFICATION</label>
              <input
                type="text"
                value={(item as any).name}
                onChange={(e) =>
                  updateItem(sectionId, item.id, { name: e.target.value })
                }
                placeholder="Certification Name"
                className="input-ruled w-full"
              />
            </div>
            <div>
              <label className="label-mono block mb-1">ISSUER</label>
              <input
                type="text"
                value={(item as any).issuer}
                onChange={(e) =>
                  updateItem(sectionId, item.id, { issuer: e.target.value })
                }
                placeholder="Issuing Organization"
                className="input-ruled w-full"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">DESCRIPTION</label>
              <RichTextArea
                value={(item as any).description}
                onChange={(value) =>
                  updateItem(sectionId, item.id, { description: value })
                }
                placeholder="Project description..."
                rows={2}
              />
            </div>
            <div>
              <label className="label-mono block mb-1">URL</label>
              <input
                type="url"
                value={(item as any).url || ""}
                onChange={(e) =>
                  updateItem(sectionId, item.id, { url: e.target.value })
                }
                placeholder="Certificate URL (optional)"
                className="input-ruled w-full"
              />
            </div>
          </div>
          <RemoveButton onClick={() => removeItem(sectionId, item.id)} />
        </div>
      );

    case "custom":
      return (
        <div className="border border-ash p-5 space-y-4">
          <div>
            <label className="label-mono block mb-1">TITLE</label>
            <input
              type="text"
              value={(item as any).title}
              onChange={(e) =>
                updateItem(sectionId, item.id, { title: e.target.value })
              }
              placeholder="Title"
              className="input-ruled w-full"
            />
          </div>
          <div>
            <label className="label-mono block mb-1">CONTENT</label>
            <RichTextArea
              value={(item as any).content}
              onChange={(value) =>
                updateItem(sectionId, item.id, { content: value })
              }
              placeholder="Content..."
              rows={4}
            />
          </div>
          <RemoveButton onClick={() => removeItem(sectionId, item.id)} />
        </div>
      );

    default:
      return null;
  }
}

/* ── Shared Remove Button ── */
function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 label-mono text-xs text-graphite hover:text-danger transition-colors cursor-pointer"
    >
      <Trash2 className="w-3 h-3" />
      REMOVE
    </button>
  );
}

/* ── Bullet Editor ── */
interface BulletEditorProps {
  bullets: string[];
  onChange: (bullets: string[]) => void;
}

function BulletEditor({ bullets, onChange }: BulletEditorProps) {
  const updateBullet = (index: number, value: string) => {
    const newBullets = [...bullets];
    newBullets[index] = value;
    onChange(newBullets);
  };

  const addBullet = () => {
    onChange([...bullets, ""]);
  };

  const removeBullet = (index: number) => {
    onChange(bullets.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {bullets.map((bullet, index) => (
        <div key={index} className="flex items-start gap-2">
          <span className="mt-1.5 text-signal font-mono text-xs select-none">
            —
          </span>
          <RichTextArea
            value={bullet}
            onChange={(value) => updateBullet(index, value)}
            placeholder="Enter bullet point..."
            rows={2}
            className="flex-1 text-sm"
          />
          <button
            onClick={() => removeBullet(index)}
            className="mt-2 p-1 text-graphite hover:text-danger transition-colors cursor-pointer"
            aria-label="Remove bullet"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      ))}
      <button
        onClick={addBullet}
        className="flex items-center gap-1.5 label-mono text-xs text-graphite hover:text-signal transition-colors cursor-pointer"
      >
        <Plus className="w-3 h-3" />
        ADD BULLET
      </button>
    </div>
  );
}

// Factory function to create empty items
export function createEmptyItem(type: string): any {
  switch (type) {
    case "experience":
      return {
        type: "experience",
        role: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        bullets: [""],
      };
    case "education":
      return {
        type: "education",
        degree: "",
        institution: "",
        location: "",
        startDate: "",
        endDate: "",
        gpa: "",
        bullets: [],
      };
    case "skills":
      return {
        type: "skills",
        category: "",
        skills: [],
      };
    case "projects":
      return {
        type: "projects",
        name: "",
        description: "",
        url: "",
        techStack: [],
        bullets: [""],
      };
    case "certifications":
      return {
        type: "certifications",
        name: "",
        issuer: "",
        date: "",
        url: "",
      };
    default:
      return {
        type: "custom",
        title: "",
        content: "",
      };
  }
}

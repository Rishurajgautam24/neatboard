import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { ResumeContent, SectionItem } from "@/types/resume";
import type { KeywordAnalysisResult } from "@/modules/keyword/keyword.service";
import { generateId } from "@/lib/id";

interface EditorState {
  // Current version data
  versionId: string | null;
  content: ResumeContent | null;
  templateId: string;
  isLoading: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  lastSavedAt: Date | null;

  // Keyword highlight state
  keywordResults: KeywordAnalysisResult | null;
  showHighlights: boolean;

  // Actions
  setVersion: (
    versionId: string,
    content: ResumeContent,
    templateId: string,
  ) => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  markSaved: () => void;
  markUnsaved: () => void;

  // Keyword actions
  setKeywordResults: (results: KeywordAnalysisResult | null) => void;
  toggleHighlights: (show: boolean) => void;

  // Content mutations
  updatePersonal: (field: string, value: string) => void;
  addPersonalLink: (label: string, url: string) => void;
  removePersonalLink: (linkId: string) => void;
  updatePersonalLink: (
    linkId: string,
    field: "label" | "url",
    value: string,
  ) => void;

  // Section mutations
  addSection: (type: string, title: string) => void;
  updateSection: (
    sectionId: string,
    updates: { title?: string; visible?: boolean },
  ) => void;
  removeSection: (sectionId: string) => void;
  reorderSections: (oldIndex: number, newIndex: number) => void;

  // Section item mutations
  addItem: (sectionId: string, item: Omit<SectionItem, "id">) => void;
  updateItem: (
    sectionId: string,
    itemId: string,
    updates: Partial<SectionItem>,
  ) => void;
  removeItem: (sectionId: string, itemId: string) => void;
  reorderItems: (sectionId: string, oldIndex: number, newIndex: number) => void;

  // Style mutations
  updateStyle: (updates: Partial<ResumeContent["style"]>) => void;

  // Template
  setTemplate: (templateId: string) => void;
}

export const useEditorStore = create<EditorState>()(
  devtools(
    (set, get) => ({
      // Initial state
      versionId: null,
      content: null,
      templateId: "ats-single",
      isLoading: true,
      isSaving: false,
      hasUnsavedChanges: false,
      lastSavedAt: null,
      keywordResults: null,
      showHighlights: true,

      // Actions
      setVersion: (versionId, content, templateId) =>
        set({
          versionId,
          content,
          templateId,
          isLoading: false,
          hasUnsavedChanges: false,
        }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSaving: (saving) => set({ isSaving: saving }),

      markSaved: () =>
        set({
          isSaving: false,
          hasUnsavedChanges: false,
          lastSavedAt: new Date(),
        }),

      markUnsaved: () => set({ hasUnsavedChanges: true }),

      // Keyword actions
      setKeywordResults: (results) =>
        set({ keywordResults: results, showHighlights: results !== null }),
      toggleHighlights: (show) => set({ showHighlights: show }),

      // Personal info mutations
      updatePersonal: (field, value) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                personal: { ...state.content.personal, [field]: value },
              }
            : null,
          hasUnsavedChanges: true,
        })),

      addPersonalLink: (label, url) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                personal: {
                  ...state.content.personal,
                  links: [
                    ...state.content.personal.links,
                    { id: generateId(), label, url },
                  ],
                },
              }
            : null,
          hasUnsavedChanges: true,
        })),

      removePersonalLink: (linkId) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                personal: {
                  ...state.content.personal,
                  links: state.content.personal.links.filter(
                    (l) => l.id !== linkId,
                  ),
                },
              }
            : null,
          hasUnsavedChanges: true,
        })),

      updatePersonalLink: (linkId, field, value) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                personal: {
                  ...state.content.personal,
                  links: state.content.personal.links.map((l) =>
                    l.id === linkId ? { ...l, [field]: value } : l,
                  ),
                },
              }
            : null,
          hasUnsavedChanges: true,
        })),

      // Section mutations
      addSection: (type, title) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                sections: [
                  ...state.content.sections,
                  {
                    id: generateId(),
                    type: type as any,
                    title,
                    visible: true,
                    items: [],
                  },
                ],
              }
            : null,
          hasUnsavedChanges: true,
        })),

      updateSection: (sectionId, updates) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                sections: state.content.sections.map((s) =>
                  s.id === sectionId ? { ...s, ...updates } : s,
                ),
              }
            : null,
          hasUnsavedChanges: true,
        })),

      removeSection: (sectionId) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                sections: state.content.sections.filter(
                  (s) => s.id !== sectionId,
                ),
              }
            : null,
          hasUnsavedChanges: true,
        })),

      reorderSections: (oldIndex, newIndex) =>
        set((state) => {
          if (!state.content) return state;
          const sections = [...state.content.sections];
          const [removed] = sections.splice(oldIndex, 1);
          sections.splice(newIndex, 0, removed);
          return {
            content: { ...state.content, sections } as ResumeContent,
            hasUnsavedChanges: true,
          };
        }),

      // Item mutations
      addItem: (sectionId, item) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                sections: state.content.sections.map((s) =>
                  s.id === sectionId
                    ? {
                        ...s,
                        items: [
                          ...s.items,
                          { ...item, id: generateId() } as SectionItem,
                        ],
                      }
                    : s,
                ),
              }
            : null,
          hasUnsavedChanges: true,
        })),

      updateItem: (sectionId, itemId, updates) =>
        set((state) => ({
          content: state.content
            ? ({
                ...state.content,
                sections: state.content.sections.map((s) =>
                  s.id === sectionId
                    ? {
                        ...s,
                        items: s.items.map((i) =>
                          i.id === itemId
                            ? ({ ...i, ...updates } as SectionItem)
                            : i,
                        ),
                      }
                    : s,
                ),
              } as ResumeContent)
            : null,
          hasUnsavedChanges: true,
        })),

      removeItem: (sectionId, itemId) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                sections: state.content.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, items: s.items.filter((i) => i.id !== itemId) }
                    : s,
                ),
              }
            : null,
          hasUnsavedChanges: true,
        })),

      reorderItems: (sectionId, oldIndex, newIndex) =>
        set((state) => {
          if (!state.content) return state;
          return {
            content: {
              ...state.content,
              sections: state.content.sections.map((s) => {
                if (s.id !== sectionId) return s;
                const items: SectionItem[] = [...s.items];
                const [removed] = items.splice(oldIndex, 1);
                items.splice(newIndex, 0, removed);
                return { ...s, items };
              }),
            } as ResumeContent,
            hasUnsavedChanges: true,
          };
        }),

      // Style mutations
      updateStyle: (updates) =>
        set((state) => ({
          content: state.content
            ? {
                ...state.content,
                style: { ...state.content.style, ...updates },
              }
            : null,
          hasUnsavedChanges: true,
        })),

      // Template
      setTemplate: (templateId) => set({ templateId, hasUnsavedChanges: true }),
    }),
    { name: "EditorStore" },
  ),
);

"use client";

import { useEffect, useCallback } from "react";
import { useEditorStore } from "@/store/editor.store";
import { updateVersionContentAction, updateVersionTemplateAction } from "@/actions/version.actions";

export function useAutosave() {
  const { versionId, content, templateId, hasUnsavedChanges, markSaved, setSaving } = useEditorStore();

  const save = useCallback(async () => {
    if (!versionId || !hasUnsavedChanges) return;

    setSaving(true);

    try {
      // Save content
      if (content) {
        await updateVersionContentAction(versionId, content);
      }

      // Save template
      await updateVersionTemplateAction(versionId, templateId);

      markSaved();
    } catch (error) {
      console.error("Failed to save:", error);
    }
  }, [versionId, content, templateId, hasUnsavedChanges, markSaved, setSaving]);

  // Autosave every 2 seconds when there are unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const timeoutId = setTimeout(() => {
      save();
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, [hasUnsavedChanges, save]);

  // Save on page unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  return { save, hasUnsavedChanges };
}

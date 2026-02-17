"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreVertical, Edit, Trash2, Copy, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { deleteResumeAction } from "@/actions/resume.actions";
import { deleteVersionAction, duplicateVersionAction } from "@/actions/version.actions";
import type { ResumeListItem } from "@/modules/resume/resume.service";
import type { ResumeVersionWithContent } from "@/modules/version/version.service";
import { CreateVersionModal } from "./create-version-modal";
import { Button } from "@/components/ui/button";

interface ResumeCardProps {
  resume: ResumeListItem;
  versions: ResumeVersionWithContent[];
}

export function ResumeCard({ resume, versions }: ResumeCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showCreateVersion, setShowCreateVersion] = useState(false);

  async function handleDeleteResume() {
    if (!confirm("Delete this resume and all its versions?")) return;

    setIsDeleting(true);
    const result = await deleteResumeAction(resume.id);
    if (!result.success) alert(result.error);
    setIsDeleting(false);
    setShowMenu(false);
    window.location.reload();
  }

  async function handleDeleteVersion(versionId: string, isMaster: boolean) {
    if (isMaster) { alert("Cannot delete the master version"); return; }
    if (!confirm("Delete this version?")) return;

    const result = await deleteVersionAction(versionId);
    if (result.success) window.location.reload();
    else alert(result.error);
  }

  async function handleDuplicateVersion(versionId: string) {
    const result = await duplicateVersionAction(versionId);
    if (result.success) window.location.reload();
    else alert(result.error);
  }

  return (
    <>
      <div className="card-accent border border-ash bg-paper transition-all duration-200 hover:translate-x-1 group">
        <div className="p-6">
          {/* ── Header Row ── */}
          <div className="flex justify-between items-start">
            <div
              className="flex-1 cursor-pointer"
              onClick={() => setExpanded(!expanded)}
            >
              <h3 className="font-display text-lg font-bold tracking-tight text-ink group-hover:text-signal transition-colors">
                {resume.title}
              </h3>
              <p className="label-mono mt-1">
                {resume.versionCount} {resume.versionCount === 1 ? "VERSION" : "VERSIONS"}
                {" · "}
                UPDATED {new Date(resume.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 text-graphite hover:text-ink cursor-pointer transition-colors"
                aria-label={expanded ? "Collapse" : "Expand"}
              >
                {expanded ? (
                  <ChevronUp size={16} strokeWidth={1.5} />
                ) : (
                  <ChevronDown size={16} strokeWidth={1.5} />
                )}
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1.5 text-graphite hover:text-ink cursor-pointer transition-colors"
                  aria-label="More options"
                >
                  <MoreVertical size={16} strokeWidth={1.5} />
                </button>

                {showMenu && (
                  <div className="absolute right-0 mt-1 w-48 bg-paper border border-ash z-10">
                    <Link
                      href={`/editor/${resume.masterVersion.id}`}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-ink hover:bg-ash/30 transition-colors"
                    >
                      <Edit size={14} strokeWidth={1.5} />
                      Edit Master
                    </Link>
                    <button
                      onClick={() => { setShowCreateVersion(true); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-ink hover:bg-ash/30 cursor-pointer transition-colors"
                    >
                      <Plus size={14} strokeWidth={1.5} />
                      New Version
                    </button>
                    <div className="border-t border-ash" />
                    <button
                      onClick={handleDeleteResume}
                      disabled={isDeleting}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-danger hover:bg-danger/5 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                      {isDeleting ? "Deleting..." : "Delete All"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Expanded: Version List ── */}
          {expanded && versions.length > 0 && (
            <div className="mt-5 pt-5 border-t border-ash">
              <div className="space-y-1">
                {versions.map((version) => (
                  <div
                    key={version.id}
                    className="flex items-center justify-between py-2.5 px-3 hover:bg-ash/20 transition-colors -mx-3"
                  >
                    <Link href={`/editor/${version.id}`} className="flex-1">
                      <div className="flex items-center gap-2">
                        {version.isMaster && (
                          <span className="text-[10px] font-mono uppercase tracking-widest bg-ink text-white px-1.5 py-0.5">
                            MASTER
                          </span>
                        )}
                        <span className={`text-sm ${version.isMaster ? "font-semibold text-ink" : "text-graphite"}`}>
                          {version.label}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-graphite/60 mt-0.5">
                        {new Date(version.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
                      </p>
                    </Link>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDuplicateVersion(version.id)}
                        className="p-1.5 text-graphite hover:text-ink cursor-pointer transition-colors"
                        title="Duplicate"
                      >
                        <Copy size={14} strokeWidth={1.5} />
                      </button>
                      {!version.isMaster && (
                        <button
                          onClick={() => handleDeleteVersion(version.id, version.isMaster)}
                          className="p-1.5 text-graphite hover:text-danger cursor-pointer transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowCreateVersion(true)}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 text-xs font-mono uppercase tracking-widest text-signal hover:text-ink cursor-pointer border border-dashed border-ash hover:border-signal transition-all"
              >
                <Plus size={14} strokeWidth={1.5} />
                Create Job Version
              </button>
            </div>
          )}
        </div>
      </div>

      <CreateVersionModal
        isOpen={showCreateVersion}
        onClose={() => setShowCreateVersion(false)}
        resumeId={resume.id}
      />
    </>
  );
}

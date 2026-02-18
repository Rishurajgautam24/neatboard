"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import {
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  ChevronDown,
  ChevronUp,
  Plus,
} from "lucide-react";
import { deleteResumeAction } from "@/actions/resume.actions";
import {
  deleteVersionAction,
  duplicateVersionAction,
} from "@/actions/version.actions";
import type { ResumeListItem } from "@/modules/resume/resume.service";
import type { ResumeVersionWithContent } from "@/modules/version/version.service";
import { CreateVersionModal } from "./create-version-modal";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/ui/bottom-sheet";

interface ResumeCardProps {
  resume: ResumeListItem;
  versions: ResumeVersionWithContent[];
}

export function ResumeCard({ resume, versions }: ResumeCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showCreateVersion, setShowCreateVersion] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState(0);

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
    if (isMaster) {
      alert("Cannot delete the master version");
      return;
    }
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

  function handleDragEnd(
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) {
    if (info.offset.x < -80) {
      setSwipeOffset(-80);
    } else {
      setSwipeOffset(0);
    }
  }

  function handleTap() {
    if (swipeOffset !== 0) {
      setSwipeOffset(0);
      return;
    }
    setExpanded(!expanded);
  }

  return (
    <>
      {/* Mobile: Swipeable Row with Actions */}
      <div className="lg:hidden relative overflow-hidden">
        {/* Background Actions (revealed on swipe) */}
        <div className="absolute inset-y-0 right-0 flex">
          <Link
            href={`/editor/${resume.masterVersion.id}`}
            className="flex items-center justify-center w-20 bg-info text-white"
          >
            <Edit size={20} strokeWidth={1.5} />
          </Link>
          <button
            onClick={handleDeleteResume}
            disabled={isDeleting}
            className="flex items-center justify-center w-20 bg-danger text-white"
          >
            <Trash2 size={20} strokeWidth={1.5} />
          </button>
        </div>

        {/* Main Card (draggable) */}
        <motion.div
          drag="x"
          dragConstraints={{ left: -80, right: 0 }}
          dragElastic={0.1}
          onDragEnd={handleDragEnd}
          animate={{ x: swipeOffset }}
          className="relative bg-paper border-b border-ash touch-pan-y"
        >
          <div className="p-4" onClick={handleTap}>
            <div className="flex justify-between items-center">
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-base font-bold tracking-tight text-ink truncate">
                  {resume.title}
                </h3>
                <p className="label-mono mt-0.5 text-xs">
                  {resume.versionCount}{" "}
                  {resume.versionCount === 1 ? "VER" : "VERS"}
                  {" · "}
                  {new Date(resume.updatedAt)
                    .toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                    .toUpperCase()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(true);
                  }}
                  className="p-2 text-graphite hover:text-ink cursor-pointer touch-target"
                  aria-label="More options"
                >
                  <MoreVertical size={18} strokeWidth={1.5} />
                </button>
                {expanded ? (
                  <ChevronUp
                    size={18}
                    className="text-graphite"
                    strokeWidth={1.5}
                  />
                ) : (
                  <ChevronDown
                    size={18}
                    className="text-graphite"
                    strokeWidth={1.5}
                  />
                )}
              </div>
            </div>

            {/* Expanded Versions (Mobile) */}
            <AnimatePresence>
              {expanded && versions.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-4 pt-4 border-t border-ash overflow-hidden"
                >
                  {versions.map((version) => (
                    <Link
                      key={version.id}
                      href={`/editor/${version.id}`}
                      className="flex items-center justify-between py-3 border-b border-ash/50 last:border-b-0"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          {version.isMaster && (
                            <span className="text-[9px] font-mono uppercase tracking-widest bg-ink text-white px-1.5 py-0.5">
                              MASTER
                            </span>
                          )}
                          <span
                            className={`text-sm ${version.isMaster ? "font-semibold text-ink" : "text-graphite"}`}
                          >
                            {version.label}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-graphite/60 mt-0.5">
                          {new Date(version.updatedAt)
                            .toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                            .toUpperCase()}
                        </p>
                      </div>
                      <Edit
                        size={14}
                        className="text-graphite"
                        strokeWidth={1.5}
                      />
                    </Link>
                  ))}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowCreateVersion(true);
                    }}
                    className="mt-3 w-full flex items-center justify-center gap-2 py-3 text-xs font-mono uppercase tracking-widest text-signal border border-dashed border-ash"
                  >
                    <Plus size={14} strokeWidth={1.5} />
                    New Version
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Desktop: Card View */}
      <div className="hidden lg:block card-accent border border-ash bg-paper transition-all duration-200 hover:translate-x-1 group">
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
                {resume.versionCount}{" "}
                {resume.versionCount === 1 ? "VERSION" : "VERSIONS"}
                {" · "}
                UPDATED{" "}
                {new Date(resume.updatedAt)
                  .toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                  .toUpperCase()}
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
                      onClick={() => {
                        setShowCreateVersion(true);
                        setShowMenu(false);
                      }}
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
                        <span
                          className={`text-sm ${version.isMaster ? "font-semibold text-ink" : "text-graphite"}`}
                        >
                          {version.label}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-graphite/60 mt-0.5">
                        {new Date(version.updatedAt)
                          .toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                          .toUpperCase()}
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
                          onClick={() =>
                            handleDeleteVersion(version.id, version.isMaster)
                          }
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

      {/* Mobile Bottom Sheet Menu */}
      <BottomSheet
        isOpen={showMenu}
        onClose={() => setShowMenu(false)}
        title="ACTIONS"
      >
        <div className="space-y-1">
          <Link
            href={`/editor/${resume.masterVersion.id}`}
            className="flex items-center gap-3 px-4 py-3 text-ink hover:bg-ash/30 transition-colors"
            onClick={() => setShowMenu(false)}
          >
            <Edit size={18} strokeWidth={1.5} />
            <span className="text-sm">Edit Master</span>
          </Link>
          <button
            onClick={() => {
              setShowCreateVersion(true);
              setShowMenu(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-ink hover:bg-ash/30 cursor-pointer transition-colors"
          >
            <Plus size={18} strokeWidth={1.5} />
            <span className="text-sm">New Version</span>
          </button>
          <div className="border-t border-ash my-2" />
          <button
            onClick={handleDeleteResume}
            disabled={isDeleting}
            className="w-full flex items-center gap-3 px-4 py-3 text-danger hover:bg-danger/5 cursor-pointer disabled:opacity-50 transition-colors"
          >
            <Trash2 size={18} strokeWidth={1.5} />
            <span className="text-sm">
              {isDeleting ? "Deleting..." : "Delete All"}
            </span>
          </button>
        </div>
      </BottomSheet>

      <CreateVersionModal
        isOpen={showCreateVersion}
        onClose={() => setShowCreateVersion(false)}
        resumeId={resume.id}
      />
    </>
  );
}

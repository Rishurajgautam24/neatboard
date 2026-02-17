"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/editor.store";
import {
    User,
    Briefcase,
    GraduationCap,
    Wrench,
    FolderOpen,
    Award,
    FileText,
    Search,
} from "lucide-react";

const SECTION_ICONS: Record<string, React.ElementType> = {
    experience: Briefcase,
    education: GraduationCap,
    skills: Wrench,
    projects: FolderOpen,
    certifications: Award,
    custom: FileText,
};

interface SectionNavProps {
    onKeywordToggle: () => void;
    showKeywords: boolean;
}

export function SectionNav({ onKeywordToggle, showKeywords }: SectionNavProps) {
    const { content } = useEditorStore();
    const [expanded, setExpanded] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);

    const scrollToSection = (id: string) => {
        setActiveId(id);
        const el = document.getElementById(`section-${id}`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const scrollToPersonal = () => {
        setActiveId("personal");
        const el = document.getElementById("section-personal");
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
        <nav
            className="bg-ink flex flex-col shrink-0 transition-[width] duration-200 ease-out overflow-hidden"
            style={{ width: expanded ? 180 : 52 }}
            onMouseEnter={() => setExpanded(true)}
            onMouseLeave={() => setExpanded(false)}
        >
            {/* Personal */}
            <button
                onClick={scrollToPersonal}
                className={`flex items-center gap-3 px-4 h-11 shrink-0 transition-colors cursor-pointer ${activeId === "personal"
                        ? "text-signal border-l-[3px] border-signal"
                        : "text-paper/50 hover:text-paper border-l-[3px] border-transparent"
                    }`}
            >
                <User size={18} strokeWidth={1.5} className="shrink-0" />
                {expanded && <span className="label-mono text-xs whitespace-nowrap">PERSONAL</span>}
            </button>

            {/* Dynamic sections */}
            {content?.sections.map((section) => {
                const Icon = SECTION_ICONS[section.type] || FileText;
                return (
                    <button
                        key={section.id}
                        onClick={() => scrollToSection(section.id)}
                        className={`flex items-center gap-3 px-4 h-11 shrink-0 transition-colors cursor-pointer ${activeId === section.id
                                ? "text-signal border-l-[3px] border-signal"
                                : "text-paper/50 hover:text-paper border-l-[3px] border-transparent"
                            }`}
                    >
                        <Icon size={18} strokeWidth={1.5} className="shrink-0" />
                        {expanded && (
                            <span className="label-mono text-xs whitespace-nowrap truncate">
                                {section.title.toUpperCase()}
                            </span>
                        )}
                    </button>
                );
            })}

            {/* Spacer */}
            <div className="flex-1" />

            {/* Keyword toggle */}
            <div className="border-t border-paper/10">
                <button
                    onClick={onKeywordToggle}
                    className={`flex items-center gap-3 px-4 h-11 w-full shrink-0 transition-colors cursor-pointer ${showKeywords
                            ? "text-signal border-l-[3px] border-signal"
                            : "text-paper/50 hover:text-paper border-l-[3px] border-transparent"
                        }`}
                >
                    <Search size={18} strokeWidth={1.5} className="shrink-0" />
                    {expanded && <span className="label-mono text-xs whitespace-nowrap">KEYWORDS</span>}
                </button>
            </div>
        </nav>
    );
}

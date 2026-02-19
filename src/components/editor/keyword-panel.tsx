"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/editor.store";
import { Search, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import type { KeywordMatch } from "@/modules/keyword/keyword.service";

export function KeywordPanel() {
  const {
    content,
    keywordResults,
    showHighlights,
    setKeywordResults,
    toggleHighlights,
  } = useEditorStore();
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!content || !jobDescription.trim()) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const resumeText = flattenResumeContent(content);

      const response = await fetch("/api/keywords/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, resumeText }),
      });

      const data = await response.json();

      if (data.success) {
        setKeywordResults(data.data);
      } else {
        setError(data.error || "Analysis failed");
      }
    } catch (err) {
      setError("Failed to analyze keywords");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-success";
    if (score >= 40) return "text-warning";
    return "text-danger";
  };

  const getImportanceLabel = (importance: KeywordMatch["importance"]) => {
    switch (importance) {
      case "high":
        return <span className="label-mono text-[10px] text-danger">HIGH</span>;
      case "medium":
        return <span className="label-mono text-[10px] text-warning">MED</span>;
      case "low":
        return (
          <span className="label-mono text-[10px] text-graphite">LOW</span>
        );
    }
  };

  return (
    <div className="bg-paper border-l border-ash w-80 h-full flex flex-col">
      {/* ── Header ── */}
      <div className="p-4 border-b border-ash">
        <h3 className="label-mono text-sm text-ink flex items-center gap-2">
          <Search className="w-4 h-4" />
          KEYWORD ANALYSIS
        </h3>
        <p className="text-xs text-graphite mt-1">
          Paste a job description to analyze keyword matches
        </p>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Job Description Input */}
        <div>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job description here..."
            rows={8}
            className="w-full px-3 py-2 border border-ash bg-transparent text-sm text-ink placeholder:text-graphite/50 focus:outline-none focus:border-signal transition-colors resize-none"
          />
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !jobDescription.trim()}
            className="w-full mt-2 bg-ink text-paper py-2.5 rounded-[2px] text-xs font-mono uppercase tracking-wider hover:bg-signal disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ANALYZING
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                ANALYZE
              </>
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div
            className="border-l-[3px] border-danger bg-danger/5 text-danger text-sm px-4 py-3 flex items-center gap-2"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Results */}
        {keywordResults && (
          <>
            {/* Match Score */}
            <div className="border border-ash p-4 text-center">
              <div className="label-mono text-xs text-graphite mb-1">
                MATCH SCORE
              </div>
              <div
                className={`font-display text-3xl font-bold ${getScoreColor(keywordResults.matchScore)}`}
              >
                {keywordResults.matchScore}%
              </div>
              <div className="label-mono text-[10px] text-graphite mt-1">
                {keywordResults.matchedKeywords.length} OF{" "}
                {keywordResults.matchedKeywords.length +
                  keywordResults.missingKeywords.length}{" "}
                KEYWORDS
              </div>
            </div>

            {/* Highlight Toggle */}
            <div className="flex items-center justify-between border border-ash px-3 py-2.5">
              <span className="text-sm text-ink flex items-center gap-2">
                {showHighlights ? (
                  <Eye className="w-4 h-4 text-signal" />
                ) : (
                  <EyeOff className="w-4 h-4 text-graphite" />
                )}
                Show Highlights
              </span>
              <button
                onClick={() => toggleHighlights(!showHighlights)}
                className={`relative w-10 h-5 rounded-full transition-colors ${
                  showHighlights ? "bg-signal" : "bg-ash"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-paper transition-transform ${
                    showHighlights ? "left-5" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            {/* Matched */}
            {keywordResults.matchedKeywords.length > 0 && (
              <div>
                <h4 className="label-mono text-xs text-success mb-2">
                  MATCHED ({keywordResults.matchedKeywords.length})
                </h4>
                <div className="space-y-1.5">
                  {keywordResults.matchedKeywords.map((match) => (
                    <div
                      key={match.keyword}
                      className="flex items-center justify-between border-l-[2px] border-success bg-success/5 px-3 py-2 text-sm"
                    >
                      <span className="font-medium text-ink">
                        {match.keyword}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="label-mono text-[10px] text-graphite">
                          {match.count}×
                        </span>
                        {getImportanceLabel(match.importance)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Missing */}
            {keywordResults.missingKeywords.length > 0 && (
              <div>
                <h4 className="label-mono text-xs text-danger mb-2">
                  MISSING ({keywordResults.missingKeywords.length})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {keywordResults.missingKeywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="px-2 py-1 bg-danger/5 text-danger text-xs border border-danger/20 rounded-[2px]"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function flattenResumeContent(content: any): string {
  const parts: string[] = [];

  parts.push(content.personal.name);
  parts.push(content.personal.summary);

  for (const section of content.sections) {
    if (!section.visible) continue;
    parts.push(section.title);

    for (const item of section.items) {
      switch (item.type) {
        case "experience":
          parts.push(item.role, item.company, ...item.bullets);
          break;
        case "education":
          parts.push(item.degree, item.institution, ...item.bullets);
          break;
        case "skills":
          parts.push(item.category, ...item.skills);
          break;
        case "projects":
          parts.push(
            item.name,
            item.description,
            ...item.techStack,
            ...item.bullets,
          );
          break;
        case "certifications":
          parts.push(item.name, item.issuer);
          break;
        case "custom":
          parts.push(item.title, item.content);
          break;
      }
    }
  }

  return parts.filter(Boolean).join(" ");
}

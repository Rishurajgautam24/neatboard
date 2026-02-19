export interface HighlightOptions {
  highlightColor?: string;
  caseSensitive?: boolean;
}

const DEFAULT_HIGHLIGHT_COLOR = "#fef08a";

export function highlightKeywords(
  text: string,
  keywords: string[],
  options: HighlightOptions = {},
): string {
  const { highlightColor = DEFAULT_HIGHLIGHT_COLOR, caseSensitive = false } =
    options;

  if (!text || keywords.length === 0) {
    return escapeHtml(text);
  }

  const escapedText = escapeHtml(text);

  const sortedKeywords = [...keywords].sort((a, b) => b.length - a.length);

  const escapedKeywords = sortedKeywords.map((k) => escapeHtml(k));

  let result = escapedText;

  for (const escaped of escapedKeywords) {
    const flags = caseSensitive ? "g" : "gi";
    const pattern = new RegExp(`\\b${escapeRegex(escaped)}\\b`, flags);

    result = result.replace(
      pattern,
      `<mark style="background-color: ${highlightColor}; padding: 0 2px; border-radius: 2px;">${escaped}</mark>`,
    );
  }

  return result;
}

export function getMatchedKeywordsList(
  matchedKeywords: Array<{ keyword: string; count: number }>,
): string[] {
  return matchedKeywords.map((k) => k.keyword);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

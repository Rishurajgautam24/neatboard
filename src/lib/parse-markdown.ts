export interface TextPart {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

export function parseMarkdown(text: string): TextPart[] {
  if (!text) return [];

  const parts: TextPart[] = [];
  const remaining = text;

  const patterns = [
    { regex: /\*\*(.+?)\*\*/g, type: "bold" as const },
    { regex: /(?<!\*)\*([^*]+?)\*(?!\*)/g, type: "italic" as const },
  ];

  interface Token {
    start: number;
    end: number;
    type: "bold" | "italic";
    content: string;
  }

  const tokens: Token[] = [];

  for (const { regex, type } of patterns) {
    let match;
    const re = new RegExp(regex.source, regex.flags);
    while ((match = re.exec(remaining)) !== null) {
      tokens.push({
        start: match.index,
        end: match.index + match[0].length,
        type,
        content: match[1],
      });
    }
  }

  if (tokens.length === 0) {
    return [{ text }];
  }

  tokens.sort((a, b) => a.start - b.start);

  const filteredTokens: Token[] = [];
  for (const token of tokens) {
    const overlaps = filteredTokens.some(
      (t) =>
        (token.start >= t.start && token.start < t.end) ||
        (token.end > t.start && token.end <= t.end) ||
        (token.start <= t.start && token.end >= t.end),
    );
    if (!overlaps) {
      filteredTokens.push(token);
    }
  }

  let lastEnd = 0;
  for (const token of filteredTokens) {
    if (token.start > lastEnd) {
      parts.push({ text: remaining.slice(lastEnd, token.start) });
    }
    parts.push({
      text: token.content,
      [token.type]: true,
    });
    lastEnd = token.end;
  }

  if (lastEnd < remaining.length) {
    parts.push({ text: remaining.slice(lastEnd) });
  }

  return parts;
}

export function renderMarkdownToHTML(text: string): string {
  if (!text) return "";

  let result = text;

  result = result.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  result = result.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, "<em>$1</em>");

  return result;
}

import React from "react";
import { Text, StyleSheet } from "@react-pdf/renderer";
import { parseMarkdown, type TextPart } from "@/lib/parse-markdown";

const styles = StyleSheet.create({
  bold: {
    fontWeight: "bold",
  },
  italic: {
    fontStyle: "italic",
  },
});

interface MarkdownTextProps {
  children: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  style?: any;
}

export function MarkdownText({
  children,
  style,
}: MarkdownTextProps): React.ReactElement {
  const parts = parseMarkdown(children);

  if (parts.length === 0) {
    return <Text style={style}>{children}</Text>;
  }

  if (parts.length === 1 && !parts[0].bold && !parts[0].italic) {
    return <Text style={style}>{children}</Text>;
  }

  return (
    <Text style={style}>
      {parts.map((part: TextPart, index: number) => {
        const partStyle = [];
        if (part.bold) partStyle.push(styles.bold);
        if (part.italic) partStyle.push(styles.italic);

        return (
          <Text
            key={index}
            style={partStyle.length > 0 ? partStyle : undefined}
          >
            {part.text}
          </Text>
        );
      })}
    </Text>
  );
}

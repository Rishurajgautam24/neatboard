import type { ResumeContent } from "@/types/resume";
import { AtsSingleTemplate } from "./ats-single";
import { ModernTwoColTemplate } from "./modern-two-col";
import { CompactProTemplate } from "./compact-pro";

interface TemplateRendererProps {
  content: ResumeContent;
  templateId: string;
}

export function TemplateRenderer({ content, templateId }: TemplateRendererProps) {
  switch (templateId) {
    case "ats-single":
      return <AtsSingleTemplate content={content} />;
    case "modern-two-col":
      return <ModernTwoColTemplate content={content} />;
    case "compact-pro":
      return <CompactProTemplate content={content} />;
    default:
      return <AtsSingleTemplate content={content} />;
  }
}

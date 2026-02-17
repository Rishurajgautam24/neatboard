import { ATSSingleTemplate } from "./ats-single";
import { ModernTwoColTemplate } from "./modern-two-col";
import { CompactProTemplate } from "./compact-pro";
import type { ResumeContent } from "@/types/resume";
import type { ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";

export type TemplateComponent = ({
  content,
}: {
  content: ResumeContent;
}) => ReactElement<DocumentProps>;

export const templateRegistry: Record<string, TemplateComponent> = {
  "ats-single": ATSSingleTemplate as TemplateComponent,
  "modern-two-col": ModernTwoColTemplate as TemplateComponent,
  "compact-pro": CompactProTemplate as TemplateComponent,
};

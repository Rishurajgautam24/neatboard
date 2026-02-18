import type { FontOption, SizePreset } from "@/lib/template-styles";

export interface ResumeContent {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
    links: Array<{
      id: string;
      label: string;
      url: string;
    }>;
  };
  sections: Array<{
    id: string;
    type:
      | "experience"
      | "education"
      | "skills"
      | "projects"
      | "certifications"
      | "custom";
    title: string;
    visible: boolean;
    items: SectionItem[];
  }>;
  style: {
    font: FontOption;
    sizePreset: SizePreset;
    fontFamily?: string;
    fontSize?: number;
    primaryColor?: string;
    lineSpacing?: number;
    sectionSpacing?: number;
    margins?: { top: number; bottom: number; left: number; right: number };
  };
}

export type SectionItem =
  | ExperienceItem
  | EducationItem
  | SkillsItem
  | ProjectsItem
  | CertificationsItem
  | CustomItem;

export interface ExperienceItem {
  id: string;
  type: "experience";
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  type: "education";
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  bullets: string[];
}

export interface SkillsItem {
  id: string;
  type: "skills";
  category: string;
  skills: string[];
}

export interface ProjectsItem {
  id: string;
  type: "projects";
  name: string;
  description: string;
  url?: string;
  techStack: string[];
  bullets: string[];
}

export interface CertificationsItem {
  id: string;
  type: "certifications";
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface CustomItem {
  id: string;
  type: "custom";
  title: string;
  content: string;
}

export interface TemplateLayoutConfig {
  columns: number;
  headerStyle: string;
  sectionDivider: string;
  bulletStyle: string;
  dateAlignment: string;
  showIcons: boolean;
  accentPosition: string;
}

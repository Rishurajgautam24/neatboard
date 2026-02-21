import type {
  LocationType,
  EmploymentType,
  ExperienceLevel,
} from "../types.js";

const remoteKeywords = [
  "remote",
  "work from home",
  "wfh",
  "anywhere",
  "distributed",
  "virtual",
];

const hybridKeywords = ["hybrid", "partially remote", "flexible location"];

const onsiteKeywords = [
  "on-site",
  "onsite",
  "in-office",
  "in office",
  "on site",
];

export function detectLocationType(
  location: string | null,
): LocationType | null {
  if (!location) return null;

  const lower = location.toLowerCase();

  if (remoteKeywords.some((k) => lower.includes(k))) {
    return "REMOTE";
  }

  if (hybridKeywords.some((k) => lower.includes(k))) {
    return "HYBRID";
  }

  if (onsiteKeywords.some((k) => lower.includes(k))) {
    return "ONSITE";
  }

  if (lower.includes("remote") && !lower.includes("not remote")) {
    return "REMOTE";
  }

  return null;
}

export function detectEmploymentType(
  title: string,
  description: string | null,
): EmploymentType | null {
  const text = `${title} ${description || ""}`.toLowerCase();

  if (
    text.includes("intern") ||
    text.includes("internship") ||
    text.includes("co-op") ||
    text.includes("coop")
  ) {
    return "INTERNSHIP";
  }

  if (
    text.includes("contract") ||
    text.includes("contractor") ||
    text.includes("consultant")
  ) {
    return "CONTRACT";
  }

  if (
    text.includes("part-time") ||
    text.includes("part time") ||
    text.includes("parttime")
  ) {
    return "PART_TIME";
  }

  if (
    text.includes("freelance") ||
    text.includes("freelancer") ||
    text.includes("independent contractor")
  ) {
    return "FREELANCE";
  }

  return "FULL_TIME";
}

export function detectExperienceLevel(title: string): ExperienceLevel | null {
  const lower = title.toLowerCase();

  if (
    lower.includes("director") ||
    lower.includes("vp") ||
    lower.includes("vice president") ||
    lower.includes("head of") ||
    lower.includes("chief") ||
    lower.includes("cto") ||
    lower.includes("ceo") ||
    lower.includes("cpto")
  ) {
    return "EXECUTIVE";
  }

  if (
    lower.includes("lead") ||
    lower.includes("principal") ||
    lower.includes("staff") ||
    lower.includes("senior manager") ||
    lower.includes("mgr")
  ) {
    return "LEAD";
  }

  if (
    lower.includes("senior") ||
    lower.includes("sr.") ||
    lower.includes("sr ") ||
    lower.includes("ii") ||
    lower.includes("iii")
  ) {
    return "SENIOR";
  }

  if (
    lower.includes("junior") ||
    lower.includes("jr.") ||
    lower.includes("jr ") ||
    lower.includes("entry") ||
    lower.includes("associate") ||
    lower.includes("grad") ||
    lower.includes("new grad") ||
    lower.includes("early career")
  ) {
    return "ENTRY";
  }

  if (
    lower.includes("mid") ||
    lower.includes("intermediate") ||
    lower.includes("ii")
  ) {
    return "MID";
  }

  return null;
}

export function cleanHtml(html: string | null): string {
  if (!html) return "";

  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeLocation(location: string | null): string | null {
  if (!location) return null;

  const cleaned = location
    .replace(/\s+/g, " ")
    .replace(/^remote\s*[-|]\s*/i, "")
    .replace(/\s*[-|]\s*remote$/i, "")
    .trim();

  if (!cleaned || cleaned.toLowerCase() === "remote") {
    return null;
  }

  return cleaned;
}

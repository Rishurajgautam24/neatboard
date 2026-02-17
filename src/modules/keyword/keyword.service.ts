export interface KeywordMatch {
  keyword: string;
  count: number;
  importance: "high" | "medium" | "low";
}

export interface KeywordAnalysisResult {
  matchedKeywords: KeywordMatch[];
  missingKeywords: string[];
  matchScore: number;
}

// Common English stop words
const STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "be", "been",
  "being", "have", "has", "had", "do", "does", "did", "will",
  "would", "could", "should", "may", "might", "must", "shall",
  "can", "need", "dare", "ought", "used", "to", "of", "in",
  "for", "on", "with", "at", "by", "from", "as", "into",
  "through", "during", "before", "after", "above", "below",
  "between", "out", "off", "over", "under", "again", "further",
  "then", "once", "here", "there", "when", "where", "why",
  "how", "all", "both", "each", "few", "more", "most", "other",
  "some", "such", "no", "nor", "not", "only", "own", "same",
  "so", "than", "too", "very", "just", "about", "also", "and",
  "but", "or", "if", "while", "this", "that", "these", "those",
  "what", "which", "who", "whom", "we", "you", "your", "they",
  "their", "it", "its", "i", "me", "my", "he", "she", "him",
  "her", "us", "our", "them", "etc", "well", "ability",
  "experience", "work", "working", "role", "team", "company",
  "responsibilities", "qualifications", "requirements",
  "preferred", "required", "strong", "excellent", "looking",
  "opportunity", "position", "candidate", "ideal", "join"
]);

// Technical terms that are high importance
const TECHNICAL_TERMS = new Set([
  "javascript", "typescript", "python", "java", "go", "rust",
  "c++", "c#", "ruby", "php", "swift", "kotlin",
  "react", "angular", "vue", "next.js", "node.js", "express",
  "django", "flask", "spring", "rails",
  "aws", "gcp", "azure", "docker", "kubernetes", "terraform",
  "ci/cd", "jenkins", "github actions",
  "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
  "graphql", "rest", "microservices", "api", "sql", "nosql",
  "agile", "scrum", "tdd", "devops", "machine learning",
  "deep learning", "data science", "full stack", "front end",
  "back end", "ui/ux", "git", "github", "gitlab"
]);

// Known compound terms
const COMPOUND_TERMS = new Set([
  "machine learning", "deep learning", "data science",
  "full stack", "front end", "back end", "ci cd",
  "unit testing", "project management", "problem solving",
  "data structures", "design patterns", "version control",
  "agile methodology", "rest api", "state management",
  "real time", "open source", "cross platform"
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s\-\+\#\.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return text.split(/\s+/).filter((t) => t.length > 1);
}

function extractBigrams(tokens: string[]): string[] {
  const bigrams: string[] = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return bigrams;
}

function countFrequency(tokens: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) || 0) + 1);
  }
  return freq;
}

function classifyImportance(
  keyword: string,
  frequency: number,
  totalTokens: number
): "high" | "medium" | "low" {
  const ratio = frequency / totalTokens;

  // Technical terms are always high importance
  if (TECHNICAL_TERMS.has(keyword)) return "high";

  // Frequency-based classification
  if (frequency >= 3 || ratio > 0.02) return "high";
  if (frequency >= 2 || ratio > 0.01) return "medium";
  return "low";
}

function countOccurrences(text: string, keyword: string): number {
  const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

export function analyzeKeywords(
  jobDescription: string,
  resumeText: string
): KeywordAnalysisResult {
  // Normalize and tokenize job description
  const normalizedJD = normalize(jobDescription);
  const jdTokens = tokenize(normalizedJD);

  // Remove stop words
  const filteredTokens = jdTokens.filter((t) => !STOP_WORDS.has(t));

  // Extract bigrams
  const bigrams = extractBigrams(filteredTokens);

  // Combine unigrams and known compound terms
  const allTokens = [...filteredTokens, ...bigrams.filter((b) => COMPOUND_TERMS.has(b))];

  // Count frequencies
  const jdKeywords = countFrequency(allTokens);

  // Normalize resume text
  const normalizedResume = normalize(resumeText);

  // Compare keywords
  const matched: KeywordMatch[] = [];
  const missing: string[] = [];

  for (const [keyword, jdCount] of jdKeywords) {
    const resumeCount = countOccurrences(normalizedResume, keyword);
    if (resumeCount > 0) {
      matched.push({
        keyword,
        count: resumeCount,
        importance: classifyImportance(keyword, jdCount, jdKeywords.size),
      });
    } else {
      missing.push(keyword);
    }
  }

  // Sort matched keywords by importance
  const importanceOrder = { high: 3, medium: 2, low: 1 };
  matched.sort(
    (a, b) => importanceOrder[b.importance] - importanceOrder[a.importance]
  );

  // Calculate match score
  const totalKeywords = jdKeywords.size;
  const matchScore = totalKeywords > 0 
    ? Math.round((matched.length / totalKeywords) * 100)
    : 0;

  return {
    matchedKeywords: matched,
    missingKeywords: missing.slice(0, 20), // Limit missing keywords
    matchScore,
  };
}

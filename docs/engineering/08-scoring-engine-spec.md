# 08 — Scoring Engine Spec

> Keyword matching and resume-to-job-description scoring. No external APIs. No ML.

---

## 1. Overview

The scoring engine analyzes how well a resume matches a job description by:

1. Extracting keywords from the job description
2. Comparing them against resume content
3. Returning matched keywords, missing keywords, and a match score

**Design constraint:** Runs server-side, CPU-light, synchronous. No external NLP services.

---

## 2. Processing Pipeline

```
Job Description (raw text)
    │
    ▼
┌──────────────────────┐
│  1. NORMALIZE         │  lowercase, remove punctuation, trim whitespace
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  2. TOKENIZE          │  split by whitespace + common delimiters
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  3. FILTER            │  remove stop words (150+ English words)
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  4. EXTRACT N-GRAMS   │  unigrams + bigrams for compound terms
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  5. FREQUENCY COUNT   │  count occurrences per token
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  6. RANK & CLASSIFY   │  rank by frequency → assign importance
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────────────────────┐
│  7. COMPARE WITH RESUME                       │
│     matched = JD keywords ∩ Resume text       │
│     missing = JD keywords - Resume text       │
│     score   = (matched / total) × 100         │
└──────────────────────────────────────────────┘
```

---

## 3. Algorithm Detail

### Step 1: Normalize

```typescript
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s\-\+\#\.]/g, ' ')  // Keep -, +, #, . for tech terms
    .replace(/\s+/g, ' ')
    .trim();
}
```

Preserves: `c++`, `c#`, `.net`, `node.js`, `ci/cd` → handled as special tokens.

### Step 2: Tokenize

```typescript
function tokenize(text: string): string[] {
  return text.split(/\s+/).filter(t => t.length > 1);
}
```

### Step 3: Filter Stop Words

Remove common English words that don't carry meaning:

```typescript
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
  // Job posting filler words
  "responsibilities", "qualifications", "requirements",
  "preferred", "required", "strong", "excellent", "looking",
  "opportunity", "position", "candidate", "ideal", "join"
]);
```

### Step 4: Extract N-grams

Capture compound technical terms:

```typescript
function extractBigrams(tokens: string[]): string[] {
  const bigrams: string[] = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return bigrams;
}

// Also detect known compound terms
const COMPOUND_TERMS = new Set([
  "machine learning", "deep learning", "data science",
  "full stack", "front end", "back end", "ci cd",
  "unit testing", "project management", "problem solving",
  "data structures", "design patterns", "version control",
  "agile methodology", "rest api", "state management",
  "real time", "open source", "cross platform"
]);
```

### Step 5: Frequency Count

```typescript
function countFrequency(tokens: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) || 0) + 1);
  }
  return freq;
}
```

### Step 6: Rank & Classify Importance

```typescript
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
```

Technical terms list (auto-classified as high):

```typescript
const TECHNICAL_TERMS = new Set([
  // Languages
  "javascript", "typescript", "python", "java", "go", "rust",
  "c++", "c#", "ruby", "php", "swift", "kotlin",
  // Frameworks
  "react", "angular", "vue", "next.js", "node.js", "express",
  "django", "flask", "spring", "rails",
  // Infrastructure
  "aws", "gcp", "azure", "docker", "kubernetes", "terraform",
  "ci/cd", "jenkins", "github actions",
  // Databases
  "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
  // Concepts
  "graphql", "rest", "microservices", "api", "sql", "nosql",
  "agile", "scrum", "tdd", "devops"
]);
```

### Step 7: Compare with Resume

```typescript
function compareWithResume(
  jdKeywords: Map<string, number>,
  resumeText: string
): KeywordAnalysisResponse {
  const normalizedResume = normalize(resumeText);
  const matched: KeywordMatch[] = [];
  const missing: string[] = [];

  for (const [keyword, jdCount] of jdKeywords) {
    const resumeCount = countOccurrences(normalizedResume, keyword);
    if (resumeCount > 0) {
      matched.push({
        keyword,
        count: resumeCount,
        importance: classifyImportance(keyword, jdCount, jdKeywords.size)
      });
    } else {
      missing.push(keyword);
    }
  }

  const matchScore = Math.round((matched.length / jdKeywords.size) * 100);

  return {
    matchedKeywords: matched.sort((a, b) =>
      importanceOrder(b.importance) - importanceOrder(a.importance)
    ),
    missingKeywords: missing,
    matchScore
  };
}
```

---

## 4. Resume Text Flattening

Convert structured `ResumeContent` to flat text for comparison:

```typescript
function flattenResumeContent(content: ResumeContent): string {
  const parts: string[] = [];

  // Personal info
  parts.push(content.personal.name);
  parts.push(content.personal.summary);

  // All sections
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
          parts.push(item.name, item.description, ...item.techStack, ...item.bullets);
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

  return parts.filter(Boolean).join(' ');
}
```

---

## 5. Response Schema

```typescript
interface KeywordAnalysisResponse {
  matchedKeywords: KeywordMatch[];
  missingKeywords: string[];
  matchScore: number;        // 0–100
}

interface KeywordMatch {
  keyword: string;
  count: number;             // Occurrences in resume
  importance: "high" | "medium" | "low";
}
```

---

## 6. Performance Characteristics

| Metric | Value |
|--------|-------|
| Average JD size | ~500 words |
| Average resume size | ~300 words |
| Processing time | < 50ms |
| CPU impact | Negligible |
| Memory | < 1MB per request |

No need for async processing, queues, or caching for MVP.

---

## 7. Future Enhancements (Post-MVP)

- TF-IDF weighting instead of simple frequency
- Synonym matching (e.g., "JS" ↔ "JavaScript")
- Skill category grouping (e.g., "React" under "Frontend Frameworks")
- AI-powered suggestions for missing keywords
- Industry-specific stop word lists

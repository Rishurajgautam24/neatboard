# 09 — Referral Matching Engine Specification

> Detailed spec for the Phase 2 matching engine that connects verified referrers to qualified candidates based on skills, experience, and company fit.

---

## 1. Overview

The matching engine is a rule-based scoring system (Phase 2, upgradeable to ML in Phase 3). It runs when:

1. A new referrer profile is approved and activated
2. A referrer updates their criteria
3. A weekly batch digest runs (Saturday 09:00 UTC)
4. A new candidate completes their profile (future, Phase 3)

**Goal:** Surface high-quality matches before candidates even search. Proactive, not reactive.

---

## 2. Triggering Logic

### Trigger Points

| Event | Trigger | Mechanism |
|-------|---------|-----------|
| Referrer approved | Admin action | Server Action → POST /api/internal/match |
| Referrer criteria updated | Referrer save | Debounced: Server Action → POST /api/internal/match |
| Weekly digest | Scheduled | Vercel Cron → POST /api/internal/match (all active referrers) |

### Cron for Weekly Digest

```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/internal/scrape",
      "schedule": "0 */6 * * *"
    },
    {
      "path": "/api/internal/match/batch",
      "schedule": "0 9 * * 6"
    }
  ]
}
```

---

## 3. Candidate Profile Data

For Phase 2, candidate matching uses data the user already has in the system:

| Data Point | Source | Notes |
|------------|--------|-------|
| Skills | User-provided profile fields (Phase 2 addition) | Free-text tags e.g. ["React", "Python"] |
| Years of experience | User-provided profile field | Integer |
| Recent job titles | From Application tracker (manual entry) | Inferred from tracker data |
| Target companies | From saved jobs / applications | Inferred from behavior |

Phase 2 adds a lightweight **candidate profile form** at `/board/profile` where users set skills + experience years. This is not a full resume — just signal for matching.

---

## 4. Matching Algorithm (Phase 2: Rule-Based)

### Input

```typescript
interface ReferrerCriteria {
  targetSkills: string[];     // e.g. ["React", "TypeScript", "AWS"]
  minExperience: number;      // years
  maxExperience: number;      // years
  monthlyLimit: number;
  referralsThisMonth: number;
}

interface CandidateProfile {
  userId: string;
  skills: string[];
  yearsExperience: number | null;
}
```

### Scoring Formula

```typescript
function scoreMatch(referrer: ReferrerCriteria, candidate: CandidateProfile): number {
  let score = 0

  // 1. Skill overlap score (0–70 points)
  const normalizedReferrerSkills = referrer.targetSkills.map(s => s.toLowerCase())
  const normalizedCandidateSkills = candidate.skills.map(s => s.toLowerCase())

  const matchingSkills = normalizedCandidateSkills.filter(s =>
    normalizedReferrerSkills.includes(s)
  )
  const skillScore = (matchingSkills.length / referrer.targetSkills.length) * 70
  score += Math.min(skillScore, 70)

  // 2. Experience range score (0–30 points)
  if (candidate.yearsExperience !== null) {
    const { minExperience, maxExperience } = referrer
    if (candidate.yearsExperience >= minExperience && candidate.yearsExperience <= maxExperience) {
      score += 30    // perfect fit
    } else {
      // Partial credit for within 1 year outside range
      const gap = Math.min(
        Math.abs(candidate.yearsExperience - minExperience),
        Math.abs(candidate.yearsExperience - maxExperience)
      )
      if (gap <= 1) score += 15
    }
  }

  return Math.round(score)
}
```

### Score Interpretation

| Score | Interpretation | Action |
|-------|---------------|--------|
| 80–100 | Strong match | Immediate notification to candidate |
| 60–79 | Good match | Included in weekly digest |
| 40–59 | Partial match | Queued for batch digest (lower priority) |
| < 40 | Weak match | No notification |

---

## 5. Matching Process Flow

```
POST /api/internal/match
Body: { referrerProfileId: string }

1. Load referrer profile (criteria, companyId, isActive)
2. Check: isActive === true AND slotsRemaining > 0
3. Query candidates:
   - Has skills field populated
   - Has NOT already been matched to this referrer (check ReferralMatch table)
   - Has NOT already sent a referral request to this referrer
4. For each candidate: scoreMatch()
5. Filter: score >= 40 (threshold for inclusion)
6. Sort by score DESC
7. Limit: max 50 candidates per referrer per run (prevent spam)
8. For each qualifying match:
   a. Upsert ReferralMatch record (referrerProfileId + candidateId)
   b. If score >= 80 AND !notificationSent: send notification email
9. Return { candidatesScored, notificationsSent }
```

---

## 6. Notification System

### Notification Template

**Subject:** `A referrer at [Company Name] is looking for your skill set`

**Body:**
```
Hi [Candidate Name],

A verified professional at [Company Name] is currently looking to refer candidates 
matching your profile.

They're looking for: [Skill 1], [Skill 2], [Skill 3]
Experience range: [Min]–[Max] years
Department: [Department]

[View Referrer Profile →]

This is a time-sensitive opportunity — they have [N] referral slots remaining this month.

Best,
The NeatBoard Team
```

### Notification Channels (Phase 2)

| Channel | Implementation | When |
|---------|---------------|------|
| Email | Resend / SendGrid | Score ≥ 80 (immediate) or weekly digest |
| In-app notification badge | DB-backed notification table (Phase 3) | Future |

### Anti-Spam Rules

- Maximum **1 notification per referrer-candidate pair** (tracked via `notificationSent` field)
- Maximum **3 notifications per candidate per week** (rate-checked at notification send time)
- Weekly digest batches remaining matches into **one email** per candidate
- Candidate can opt-out via unsubscribe link (compliance)

---

## 7. ReferralMatch Table Management

```typescript
// On each matching run:
await prisma.referralMatch.upsert({
  where: {
    referrerProfileId_candidateId: { referrerProfileId, candidateId }
  },
  create: {
    referrerProfileId,
    candidateId,
    matchScore: score,
    notificationSent: score >= 80,
  },
  update: {
    matchScore: score,              // update if criteria changed
    // do NOT reset notificationSent — spam prevention
  }
})
```

---

## 8. Monthly Limit Reset

A Vercel Cron runs on the 1st of each month at 00:00 UTC to reset `referralsThisMonth`:

```json
{
  "path": "/api/internal/referrals/reset-monthly",
  "schedule": "0 0 1 * *"
}
```

```typescript
// Internal route handler:
await prisma.referrerProfile.updateMany({
  where: { isActive: true },
  data: { referralsThisMonth: 0 }
})
```

---

## 9. Phase 3: ML-Based Scoring Upgrade

When data volume justifies it (>500 referrers, >5,000 candidates):

| Component | Phase 3 Addition |
|-----------|-----------------|
| Skill embedding | Map skills to embeddings (OpenAI or local SBERT model) |
| Cosine similarity | Replace exact match with semantic similarity |
| Behavioral signals | Weight by: candidate applied to same company, viewed company jobs |
| Outcome feedback | Fine-tune using successful referral → interview data |
| Score threshold | Adjust thresholds based on historical conversion rates |

Architecture upgrade: Move matching engine to a dedicated Python microservice (Railway) with a REST API called from the Next.js app.

---

## 10. Matching Engine Performance Targets

| Metric | Target |
|--------|--------|
| Match computation per referrer (1000 candidates) | < 5 seconds |
| Notification delivery latency | < 2 minutes after match run |
| Weekly digest batch (100 referrers) | < 30 minutes |
| False positive rate (irrelevant notifications) | < 20% (measured by candidate response rate) |

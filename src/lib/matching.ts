export interface ReportData {
  id: string;
  type: string; // "lost" | "found"
  title: string;
  description: string;
  category: string;
  location: string;
  eventTime: Date | string;
  photoUrl?: string | null;
  reporterName?: string;
  reporterContact?: string;
  status?: string;
  createdAt?: Date | string;
}

export interface MatchScoreResult {
  confidenceScore: number;
  explanation: string;
  details: {
    textScore: number;
    locationScore: number;
    categoryScore: number;
    timeScore: number;
    sharedKeywords: string[];
    timeDifferenceHours: number;
    sameCategory: boolean;
    locationMatch: boolean;
  };
}

/**
 * Standard list of English stop words to ignore when extracting key semantic words
 */
const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
  "any", "are", "aren't", "as", "at", "be", "because", "been", "before", "being",
  "below", "between", "both", "but", "by", "can't", "cannot", "could", "couldn't",
  "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during",
  "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't",
  "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here",
  "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i",
  "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's",
  "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself",
  "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought",
  "our", "ours", "ourselves", "out", "over", "own", "same", "shan't", "she",
  "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such",
  "than", "that", "that's", "the", "their", "theirs", "them", "themselves",
  "then", "there", "there's", "these", "they", "they'd", "they'll", "they're",
  "they've", "this", "those", "through", "to", "too", "under", "until", "up",
  "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were",
  "weren't", "what", "what's", "when", "when's", "where", "where's", "which",
  "while", "who", "who's", "whom", "why", "why's", "with", "won't", "would",
  "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours",
  "yourself", "yourselves", "lost", "found", "item", "please", "contact", "someone"
]);

/**
 * Tokenize string into a set of normalized alphanumeric words (length >= 2)
 */
export function tokenizeText(text: string): Set<string> {
  const normalized = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return new Set(normalized);
}

/**
 * Compute standard Levenshtein distance between two strings
 */
export function levenshteinDistance(s1: string, s2: string): number {
  const m = s1.length;
  const n = s2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1, // deletion
          dp[i][j - 1] + 1, // insertion
          dp[i - 1][j - 1] + 1 // substitution
        );
      }
    }
  }

  return dp[m][n];
}

/**
 * Computes location similarity:
 * - 1.0 if identical or one is a substring of another
 * - else Levenshtein ratio: 1 - distance / max(length)
 */
export function computeLocationSimilarity(locA: string, locB: string): number {
  const a = locA.toLowerCase().trim();
  const b = locB.toLowerCase().trim();

  if (!a && !b) return 1.0;
  if (!a || !b) return 0.0;
  if (a === b) return 1.0;

  // Substring check
  if (a.includes(b) || b.includes(a)) {
    return 1.0;
  }

  // Token overlap check for campus buildings (e.g. "Library 2nd Floor" vs "Main Library")
  const tokensA = a.split(/\s+/).filter(Boolean);
  const tokensB = b.split(/\s+/).filter(Boolean);
  const common = tokensA.filter((t) => tokensB.includes(t));
  if (common.length > 0) {
    const tokenOverlapScore = (2 * common.length) / (tokensA.length + tokensB.length);
    if (tokenOverlapScore >= 0.5) {
      return Math.max(0.75, tokenOverlapScore);
    }
  }

  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1.0;
  const dist = levenshteinDistance(a, b);
  const ratio = Math.max(0, 1 - dist / maxLen);
  return ratio;
}

/**
 * Computes time proximity score:
 * - 1.0 if within 24 hours of each other
 * - Linearly decaying to 0.0 at 14 days (336 hours) apart
 */
export function computeTimeSimilarity(timeA: Date | string, timeB: Date | string): {
  score: number;
  diffHours: number;
} {
  const dateA = new Date(timeA);
  const dateB = new Date(timeB);
  const diffMs = Math.abs(dateA.getTime() - dateB.getTime());
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours <= 24) {
    return { score: 1.0, diffHours };
  }

  const maxHours = 14 * 24; // 336 hours (14 days)
  if (diffHours >= maxHours) {
    return { score: 0.0, diffHours };
  }

  // Linear decay from 24h (1.0) to 336h (0.0)
  const score = 1.0 - (diffHours - 24) / (maxHours - 24);
  return { score: Math.max(0, Math.min(1.0, score)), diffHours };
}

/**
 * Format hours into a clean human readable string
 */
function formatTimeGap(hours: number): string {
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `within ${mins} minute${mins === 1 ? "" : "s"}`;
  }
  if (hours <= 24) {
    const roundedHours = Math.round(hours);
    return `within ${roundedHours} hour${roundedHours === 1 ? "" : "s"}`;
  }
  const days = Math.round(hours / 24);
  return `about ${days} day${days === 1 ? "" : "s"} apart`;
}

/**
 * Assembles a plain-language explanation from the scoring features
 */
export function generateExplanation(
  sharedKeywords: string[],
  categoryA: string,
  categoryB: string,
  locationA: string,
  locationB: string,
  locScore: number,
  timeDiffHours: number,
  confidenceScore: number
): string {
  const parts: string[] = [];

  // Keywords explanation
  if (sharedKeywords.length > 0) {
    const keywordsList = sharedKeywords.slice(0, 4).map((k) => `'${k}'`).join(", ");
    parts.push(`Both mention ${keywordsList}`);
  } else {
    parts.push("Descriptions share related context");
  }

  // Category explanation
  const sameCat = categoryA.trim().toLowerCase() === categoryB.trim().toLowerCase();
  if (sameCat) {
    parts.push(`Same category (${categoryA})`);
  } else {
    parts.push(`Different categories (${categoryA} / ${categoryB})`);
  }

  // Location explanation
  if (locScore >= 0.9) {
    parts.push(`Reported at the same location (${locationA})`);
  } else if (locScore >= 0.6) {
    parts.push(`Reported near similar locations ('${locationA}' and '${locationB}')`);
  } else {
    parts.push(`Locations differ ('${locationA}' vs '${locationB}')`);
  }

  // Time explanation
  parts.push(`Reported ${formatTimeGap(timeDiffHours)}.`);

  return parts.join(". ");
}

/**
 * Optional LLM-based explanation enhancement via feature flag
 */
async function getLlmExplanationIfEnabled(
  defaultExplanation: string,
  a: ReportData,
  b: ReportData,
  confidence: number
): Promise<string> {
  const isLlmEnabled = process.env.USE_LLM_EXPLANATION === "true";
  const geminiApiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

  if (!isLlmEnabled || !geminiApiKey) {
    return defaultExplanation;
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Synthesize a concise 1-2 sentence match summary for two campus lost & found reports:
Report 1: "${a.title}" (${a.category}, at ${a.location})
Report 2: "${b.title}" (${b.category}, at ${b.location})
Confidence: ${confidence}%
Default explanation: "${defaultExplanation}"
Keep it crisp, objective and helpful.`,
                },
              ],
            },
          ],
        }),
      }
    );

    if (response.ok) {
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text && typeof text === "string" && text.trim().length > 10) {
        return text.trim();
      }
    }
  } catch (err) {
    // Fall back quietly to deterministic explanation
    console.warn("LLM explanation generation skipped/fallback:", err);
  }

  return defaultExplanation;
}

/**
 * Standalone, pure TypeScript matching function
 * Computes:
 * - Text similarity (Jaccard on title + description + category) [Weight: 0.5]
 * - Location similarity (Levenshtein + substring) [Weight: 0.2]
 * - Category exact match [Weight: 0.1]
 * - Time proximity (within 24h = 1.0, decaying to 14d = 0.0) [Weight: 0.2]
 * Total confidence: 0 - 100
 */
export function scoreMatch(a: ReportData, b: ReportData): MatchScoreResult {
  // 1. Text Similarity (Jaccard on tokens)
  const textA = `${a.title} ${a.description} ${a.category}`;
  const textB = `${b.title} ${b.description} ${b.category}`;
  const tokensA = tokenizeText(textA);
  const tokensB = tokenizeText(textB);

  const intersection = new Set([...tokensA].filter((x) => tokensB.has(x)));
  const union = new Set([...tokensA, ...tokensB]);

  const textScore = union.size === 0 ? 0 : intersection.size / union.size;
  const sharedKeywords = Array.from(intersection);

  // 2. Location Similarity
  const locationScore = computeLocationSimilarity(a.location, b.location);

  // 3. Category Match
  const sameCategory =
    a.category.trim().toLowerCase() === b.category.trim().toLowerCase();
  const categoryScore = sameCategory ? 1.0 : 0.0;

  // 4. Time Proximity
  const { score: timeScore, diffHours } = computeTimeSimilarity(
    a.eventTime,
    b.eventTime
  );

  // Weighted Combination
  const weightedRaw =
    textScore * 0.5 +
    locationScore * 0.2 +
    categoryScore * 0.1 +
    timeScore * 0.2;

  // 0 - 100 scale, rounded to 1 decimal place
  const confidenceScore = Math.round(weightedRaw * 1000) / 10;

  const explanation = generateExplanation(
    sharedKeywords,
    a.category,
    b.category,
    a.location,
    b.location,
    locationScore,
    diffHours,
    confidenceScore
  );

  return {
    confidenceScore,
    explanation,
    details: {
      textScore,
      locationScore,
      categoryScore,
      timeScore,
      sharedKeywords,
      timeDifferenceHours: diffHours,
      sameCategory,
      locationMatch: locationScore >= 0.8,
    },
  };
}

/**
 * Async version of scoreMatch that also checks the optional USE_LLM_EXPLANATION flag
 */
export async function scoreMatchAsync(
  a: ReportData,
  b: ReportData
): Promise<MatchScoreResult> {
  const result = scoreMatch(a, b);
  const refinedExplanation = await getLlmExplanationIfEnabled(
    result.explanation,
    a,
    b,
    result.confidenceScore
  );
  return {
    ...result,
    explanation: refinedExplanation,
  };
}

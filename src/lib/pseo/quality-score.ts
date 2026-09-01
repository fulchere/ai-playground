export type QualityGateResult = {
  passed: boolean;
  score: number;
  gates: Record<string, { passed: boolean; value: number | string; threshold: string }>;
  recommendation?: "publish" | "noindex" | "reject";
};

export type PageQualityInput = {
  slug: string;
  template: string;
  wordCount: number;
  dataPointCount: number;
  dataSources: string[];
  h2Count: number;
  internalLinkCount: number;
  siblingTexts?: string[];
  bodyText?: string;
  isToolPage?: boolean;
};

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3),
  );
}

export function lexicalOverlap(a: string, b: string): number {
  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  const intersection = [...tokensA].filter((t) => tokensB.has(t)).length;
  return intersection / Math.min(tokensA.size, tokensB.size);
}

export function computeQualityScore(input: PageQualityInput): QualityGateResult {
  const minWords = input.isToolPage ? 500 : 800;
  const minDataPoints = 8;
  const minUniqueness = 0.6;
  const maxOverlap = 0.85;
  const minSources = 3;
  const minH2 = 4;
  const minLinks = 8;
  const minScore = 75;

  const gates: QualityGateResult["gates"] = {};

  gates.dataPoints = {
    passed: input.dataPointCount >= minDataPoints,
    value: input.dataPointCount,
    threshold: `>=${minDataPoints}`,
  };

  gates.wordCount = {
    passed: input.wordCount >= minWords,
    value: input.wordCount,
    threshold: `>=${minWords}`,
  };

  gates.dataSources = {
    passed: input.dataSources.length >= minSources,
    value: input.dataSources.length,
    threshold: `>=${minSources}`,
  };

  gates.h2Sections = {
    passed: input.h2Count >= minH2,
    value: input.h2Count,
    threshold: `>=${minH2}`,
  };

  gates.internalLinks = {
    passed: input.internalLinkCount >= minLinks,
    value: input.internalLinkCount,
    threshold: `>=${minLinks}`,
  };

  let maxSiblingOverlap = 0;
  if (input.bodyText && input.siblingTexts?.length) {
    for (const sibling of input.siblingTexts) {
      maxSiblingOverlap = Math.max(maxSiblingOverlap, lexicalOverlap(input.bodyText, sibling));
    }
  }

  gates.uniqueness = {
    passed: maxSiblingOverlap <= maxOverlap,
    value: Math.round((1 - maxSiblingOverlap) * 100) / 100,
    threshold: `overlap<=${maxOverlap}`,
  };

  const weights = {
    dataPoints: 20,
    wordCount: 15,
    dataSources: 15,
    h2Sections: 10,
    internalLinks: 15,
    uniqueness: 25,
  };

  let score = 0;
  if (gates.dataPoints.passed) score += weights.dataPoints;
  else score += weights.dataPoints * (input.dataPointCount / minDataPoints);
  if (gates.wordCount.passed) score += weights.wordCount;
  else score += weights.wordCount * (input.wordCount / minWords);
  if (gates.dataSources.passed) score += weights.dataSources;
  if (gates.h2Sections.passed) score += weights.h2Sections;
  if (gates.internalLinks.passed) score += weights.internalLinks;
  if (gates.uniqueness.passed) score += weights.uniqueness;
  else if (maxSiblingOverlap > maxOverlap) score += 0;

  score = Math.round(Math.min(100, score));
  const allPassed = Object.values(gates).every((g) => g.passed) && score >= minScore;

  let recommendation: QualityGateResult["recommendation"] = "publish";
  if (maxSiblingOverlap > maxOverlap) recommendation = "noindex";
  else if (!allPassed) recommendation = "reject";

  return {
    passed: allPassed,
    score,
    gates,
    recommendation,
  };
}

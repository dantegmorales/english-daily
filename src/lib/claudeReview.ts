export const MAX_REVIEW_TEXT = 3000;
export const MAX_REVIEW_PROMPT = 2000;
export const MAX_RECALL_VARIANT_TEXT = 1000;

export type ReviewRequest =
  | { kind: 'writing' | 'speaking'; text: string; prompt: string }
  | { kind: 'journal'; text: string };

export interface ReviewCorrection {
  original: string;
  hint: string;
  correction: string;
}

export interface NaturalPhrasing {
  original: string;
  better: string;
  why: string;
}

/** Feedback on ideas and organization, returned for writing and journal reviews. */
export interface WritingAnalysis {
  works: string;
  task: string;
  structure: string[];
  natural: NaturalPhrasing[];
  upgrade: string;
}

export interface ReviewResult {
  corrections: ReviewCorrection[];
  analysis?: WritingAnalysis;
}

export interface RecallVariantRequest {
  original: string;
  correction: string;
}

export interface RecallVariant {
  prompt: string;
  answer: string;
}

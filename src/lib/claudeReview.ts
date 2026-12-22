export const MAX_REVIEW_TEXT = 3000;
export const MAX_REVIEW_PROMPT = 2000;
export const MAX_RECALL_VARIANT_TEXT = 1000;

export type ReviewRequest =
  | { kind: 'writing' | 'speaking' | 'retell'; text: string; prompt: string }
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

/** Feedback on a retell: which ideas from the source came through, and how the rounds compare. */
export interface RetellAnalysis {
  covered: string[];
  missing: string[];
  fluency: string;
  model: string;
}

export interface ReviewResult {
  corrections: ReviewCorrection[];
  /** Claude sent corrections, but none of them matches the text. So the empty list does not mean "no mistakes". */
  unchecked?: boolean;
  analysis?: WritingAnalysis;
  retell?: RetellAnalysis;
}

export interface RecallVariantRequest {
  original: string;
  correction: string;
}

export interface RecallVariant {
  prompt: string;
  answer: string;
}

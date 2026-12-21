/** Types for scripts/content-freshness.mjs (see tests/freshness.test.ts). */
export declare const THRESHOLDS: {
  reviewDueDays: number;
  overdueDays: number;
  updateStaleDays: number;
};

export type Verdict = 'fresh' | 'due' | 'overdue' | 'unknown';

export interface FreshnessResult {
  reviewed: string | null;
  ageDays: number | null;
  verdict: Verdict;
  futureDated: boolean;
  latestUpdate: string | null;
  updateAgeDays: number | null;
  updateStale: boolean;
  thresholds: typeof THRESHOLDS;
}

export declare function parseIsoDate(value: string): Date | null;
export declare function daysBetween(from: Date, to: Date): number;
export declare function readReviewedDate(source: string): string | null;
export declare function readUpdateDates(source: string): string[];
export declare function assess(input: {
  reviewed: string | null;
  updates: string[];
  today: Date;
}): FreshnessResult;
export declare function toMarkdown(result: FreshnessResult): string;

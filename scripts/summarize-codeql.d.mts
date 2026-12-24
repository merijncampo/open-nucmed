export interface CodeqlSummary {
  runs: number;
  findings: number;
  rules: Array<[string, number]>;
}
export declare function summarizeSarif(reports: unknown[]): CodeqlSummary;
export declare function formatSummary(summary: CodeqlSummary): string;

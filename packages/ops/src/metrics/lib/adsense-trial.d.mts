type Source = (path: string) => Record<string, string | number>[];
type Metadata = (path: string) => unknown;
export declare function trialReport(
  ledger: unknown,
  today: string,
  csv: Source,
  json: Metadata
): string[];
export declare function desktopReport(
  ledger: unknown,
  week: string | undefined,
  csv: Source,
  json: Metadata
): string[];

export const MAX_PART_BYTES: number;
export function readCsvParts(path: string): string;
export function writeCsvParts(path: string, text: string, maxBytes?: number): string[];

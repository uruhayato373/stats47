import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { activeDay } from './x-pilot.mjs';

export function history(dir) {
  const runs = [];
  if (existsSync(dir)) {
    for (const d of readdirSync(dir)
      .filter((d) => /^\d{4}-\d\d-\d\d$/.test(d) && activeDay(d))
      .sort()
      .reverse()) {
      const path = join(dir, d, 'x-pilot.json');
      if (existsSync(path)) runs.push(JSON.parse(readFileSync(path, 'utf8')));
    }
  }
  return { last: runs[0], records: runs.flatMap((r) => r.records) };
}

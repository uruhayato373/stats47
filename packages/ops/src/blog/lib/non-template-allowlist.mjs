/**
 * 型から作られていない統計の図 (旧形式) の許可一覧。縮小専用 (CHART-TYPE-ROLLOUT-01 ③)。
 * 要素は `<slug>/<図の basename>`。作り直した図は一覧から外し、足さない。
 */
import fs from 'node:fs';
import path from 'node:path';

import { datasetPath } from '../../../../../config/datasets.mjs';

export const NON_TEMPLATE_ALLOWLIST_PATH = datasetPath('blog.non-template-charts');

/** @returns {Set<string>} */
export function loadNonTemplateAllowlist(projectRoot) {
  const p = path.join(projectRoot, NON_TEMPLATE_ALLOWLIST_PATH);
  if (!fs.existsSync(p)) return new Set();
  return new Set(JSON.parse(fs.readFileSync(p, 'utf8')).entries ?? []);
}

// data/site/url-history/ranking-redirects.json → src/content/ranking-page-redirects.generated.ts
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { datasetPath } from "../../../config/datasets.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const { redirects } = JSON.parse(readFileSync(datasetPath("site.ranking-redirects"), "utf8"));
const lines = [...redirects]
  .sort((a, b) => (a.from < b.from ? -1 : 1))
  .map((r) => `  ${JSON.stringify(r.from)}: ${JSON.stringify(r.norm ? [r.to, r.norm] : [r.to])},`);
writeFileSync(
  `${root}packages/data-configs/src/content/ranking-page-redirects.generated.ts`,
  `// 自動生成: 台帳 site.ranking-redirects から作る。手で編集しない。
// 作り直し: \`node packages/data-configs/scripts/gen-ranking-page-redirects.mjs\`
// 台帳との一致は __tests__/href.test.ts が固定する。
// [転送先のキー, 開く計算方法 (?norm=)] だけを持つ小さな表 (理由の文は持たない)。ブラウザ部品も読むため台帳を丸ごと import しない。
export const RANKING_PAGE_REDIRECTS: Readonly<Record<string, readonly [to: string, norm?: string]>> = {
${lines.join("\n")}
};
`,
);

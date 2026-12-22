import { METRIC_DEFINITIONS_DIR } from '../../../config/paths.mjs';
/**
 * src/metrics/*.ts を walk して src/registry.ts の autogen 部分を再生成する。
 *
 * 使い方:
 *   tsx packages/data-configs/scripts/build-registry.ts
 *   tsx packages/data-configs/scripts/build-registry.ts --check
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { METRICS_DIR, REGISTRY_FILE, keyToIdentifier } from "./_lib.js";

const IMPORTS_START = "// AUTOGEN_IMPORTS_START";
const IMPORTS_END = "// AUTOGEN_IMPORTS_END";
const REGISTRY_START = "// AUTOGEN_REGISTRY_START";
const REGISTRY_END = "// AUTOGEN_REGISTRY_END";

function main() {
  const check = process.argv.includes("--check");
  const files = readdirSync(METRICS_DIR)
    .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts"))
    .sort();

  if (files.length === 0) {
    throw new Error("No metric definitions in " + METRICS_DIR);
  }

  const entries = files.map((f) => {
    const key = f.replace(/\.ts$/, "");
    const ident = keyToIdentifier(key);
    return { key, ident, file: `../../../${METRIC_DEFINITIONS_DIR}/${key}` };
  });

  const importLines = entries
    .map((e) => `import { ${e.ident} } from "${e.file}";`)
    .join("\n");

  // キーは定義の key から引く (ファイル名との一致は validate:config が検査する)。
  // キーを文字でも並べると、指標が 5,800 を超えたところで 1 ファイルの上限 1MB を超える
  const registryLines = entries
    .map((e) => `  ${e.ident},`)
    .join("\n");

  const oldContent = readFileSync(REGISTRY_FILE, "utf-8");

  const newContent = oldContent
    .replace(
      new RegExp(`${IMPORTS_START}[\\s\\S]*?${IMPORTS_END}`),
      `${IMPORTS_START}\n${importLines}\n${IMPORTS_END}`,
    )
    .replace(
      new RegExp(`${REGISTRY_START}[\\s\\S]*?${REGISTRY_END}`),
      `${REGISTRY_START}\nconst METRICS: readonly MetricConfig[] = [\n${registryLines}\n];\n\nexport const METRICS_REGISTRY: MetricRegistry = Object.fromEntries(METRICS.map((metric) => [metric.key, metric]));\n${REGISTRY_END}`,
    );

  if (check) {
    if (newContent !== oldContent) {
      console.error(`[registry] stale: ${entries.length} metric files do not match registry.ts`);
      console.error("[registry] fix: npm run build:registry --workspace=@stats47/data-configs");
      process.exit(1);
    }
    console.log(`[registry] fresh: ${entries.length} metrics`);
    return;
  }

  writeFileSync(REGISTRY_FILE, newContent);
  console.log(`[registry] built with ${entries.length} metrics`);
}

main();

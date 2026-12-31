// 本番のサーバービルドで、指標の定義 (packages/data-configs/src/registry.ts) を圧縮した 1 本の文字列に置き換える webpack loader。
//
// なぜ要るか (2026-12-31): 定義は 7,256 件で、そのまま束ねると同じ内容が 2 つのチャンクに入り計 14.2MB になる。
// Worker の上限 (展開後 64MiB) まで残り約 3MB で、指標を 900 件ほど足すとデプロイできなくなるところだった。
// 圧縮すると 2 つ合わせて約 1MB。開発サーバーと型検査は元の registry.ts をそのまま読む。
const assert = require("node:assert");
const { brotliCompressSync, brotliDecompressSync, constants } = require("node:zlib");

let packed;

/** 定義を圧縮した base64。関数や undefined など JSON で欠ける値が混ざったら、黙って落とさずビルドを止める */
function packRegistry(registryPath) {
  const { require: tsRequire } = require("tsx/cjs/api");
  const { METRICS_REGISTRY } = tsRequire(registryPath, __filename);
  const json = Buffer.from(JSON.stringify(METRICS_REGISTRY), "utf8");
  const body = brotliCompressSync(json, { params: { [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: json.length } });
  assert.deepStrictEqual(JSON.parse(brotliDecompressSync(body).toString("utf8")), METRICS_REGISTRY);
  return body.toString("base64");
}

/** 復元した定義は globalThis に 1 つだけ置く (同じ Worker の複数のチャンクが、それぞれ展開しないように) */
function packedModuleSource(base64) {
  return `import { brotliDecompressSync } from "node:zlib";
const store = globalThis;
export const METRICS_REGISTRY = (store.__stats47MetricsRegistry ??= JSON.parse(brotliDecompressSync(Buffer.from("${base64}", "base64")).toString("utf8")));
export function getMetricConfig(key) { return METRICS_REGISTRY[key]; }
export function listAllMetrics() { return Object.values(METRICS_REGISTRY); }
`;
}

module.exports = function packMetricRegistryLoader() {
  packed ??= packRegistry(this.resourcePath);
  return packedModuleSource(packed);
};
module.exports.packRegistry = packRegistry;
module.exports.packedModuleSource = packedModuleSource;

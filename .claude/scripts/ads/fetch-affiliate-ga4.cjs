#!/usr/bin/env node
// 本体は packages/ops/src/ads/fetch-affiliate-ga4。手動実行用 (週次 CI affiliate-ga4-weekly.yml は 2026-12-03 に廃止)
const impl = require("../../../packages/ops/src/ads/fetch-affiliate-ga4.cjs");

module.exports = impl;

if (require.main === module) {
  impl.main().catch((e) => {
    process.stderr.write(`[error] ${e.message}\n`);
    process.exit(1);
  });
}

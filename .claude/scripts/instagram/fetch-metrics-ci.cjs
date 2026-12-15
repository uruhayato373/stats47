#!/usr/bin/env node
// GitHub Actions が参照する入口。取得・検証・記録は ops で一元管理。
require("../../../packages/ops/src/sns/instagram-fetch-metrics.cjs");

#!/usr/bin/env node
"use strict";
// 本体は packages/ops/src/sns/verify-x-posted.cjs。このパスは定例 (scripts/scheduled/x-verify-posted.sh) とスキルが名指しする入口。
const impl = require("../../../packages/ops/src/sns/verify-x-posted.cjs");
if (require.main === module) {
  impl.main().catch((e) => {
    console.error(e.message || e);
    process.exitCode = 1;
  });
}
module.exports = impl;

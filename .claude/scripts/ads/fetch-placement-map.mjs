#!/usr/bin/env node
// 入口。本体は packages/ops/src/ads/fetch-placement-map.mjs (skill・agent がこのパスで起動する)
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { main } from "../../../packages/ops/src/ads/fetch-placement-map.mjs";

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (e) {
    console.error("Fatal:", e?.message ?? e);
    process.exit(1);
  }
}

#!/usr/bin/env node
// 入口。本体は packages/ops/src/ai-content/fix-count-unit.mjs (publish-ai-content.yml の rewrite=count-unit がこのパスで起動する)
import { main } from "../../../packages/ops/src/ai-content/fix-count-unit.mjs";

await main();

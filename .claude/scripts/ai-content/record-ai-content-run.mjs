#!/usr/bin/env node
// 入口。本体は packages/ops/src/ai-content/record-ai-content-run.mjs (run-claude-batch.sh がこのパスで起動する)
import { cli } from "../../../packages/ops/src/ai-content/record-ai-content-run.mjs";

export * from "../../../packages/ops/src/ai-content/record-ai-content-run.mjs";
cli();

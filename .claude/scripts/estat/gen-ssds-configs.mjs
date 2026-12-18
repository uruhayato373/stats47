#!/usr/bin/env node
// 本体は packages/ops/src/estat/gen-ssds-configs.mjs。このパスは workflow・スキル・hook が名指しする入口として残す。
// 本体はテストから判定の関数だけを読めるよう、直接起動のときしか処理を走らせない。入口からは main を呼ぶ。
import { main } from "../../../packages/ops/src/estat/gen-ssds-configs.mjs";

main();

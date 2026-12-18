#!/usr/bin/env node
// 本体は packages/ops/src/estat/build-expansion-queue.mjs。このパスは workflow・スキル・エージェントが名指しする入口として残す。
// 本体は読み込まれた時点で引数を読んで動くので、入口は読み込むだけでよい。
import "../../../packages/ops/src/estat/build-expansion-queue.mjs";

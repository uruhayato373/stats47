import "server-only";

import fs from "node:fs";
import path from "node:path";

import { datasetDir } from "../../../../config/datasets.mjs";

import { frontmatterValue, statePath, wrap, type Wrapped } from "./state-io";

/**
 * エージェントが読む記憶 (`.claude/memory/*.md`) の一覧。agents / skills はモデル・使用量と一緒に agent-models.ts が持つ。
 *
 * ★frontmatter だけ読む。記憶は 100 件を超えるので、本文まで読むと毎リクエスト数 MB を舐めることになる。
 *   ここで要るのは「何が書いてあるか」の一覧で、中身の検査は `check-agent-skill-consistency.cjs` が別に持っている。
 */

export interface MemoryEntry {
  name: string;
  description: string;
  type: string | null;
  relPath: string;
}

const HEAD_BYTES = 4096;
const DESCRIPTION_MAX = 200;

/** 先頭 N バイトだけ読む */
function readTextHead(abs: string, bytes: number): string {
  const fd = fs.openSync(abs, "r");
  try {
    const buf = Buffer.alloc(bytes);
    const read = fs.readSync(fd, buf, 0, bytes, 0);
    return buf.subarray(0, read).toString("utf8");
  } finally {
    fs.closeSync(fd);
  }
}

export function agentMemories(): Wrapped<MemoryEntry[]> {
  return wrap(() => {
    const dir = statePath(datasetDir("agent.memory"));
    if (!fs.existsSync(dir)) return [];
    const root = statePath(".");
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .sort()
      .map((f) => {
        const abs = path.join(dir, f);
        const head = readTextHead(abs, HEAD_BYTES);
        return {
          name: frontmatterValue(head, "name") ?? path.basename(f, ".md"),
          description: (frontmatterValue(head, "description") ?? "").slice(0, DESCRIPTION_MAX),
          type: frontmatterValue(head, "type"),
          relPath: path.relative(root, abs).split(path.sep).join("/"),
        };
      })
      .filter((e) => e.name !== "index" && e.name !== "MEMORY");
  });
}

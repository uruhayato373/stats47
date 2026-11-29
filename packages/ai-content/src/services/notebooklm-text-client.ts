/**
 * NotebookLM CLI (`~/bin/notebooklm ask --json`) を「prompt を渡して本文を受け取る」書き手として使う。
 *
 * - NotebookLM は prompt にある提供データから書く。ノートブックのソースは書き換えない
 * - CLI は `--conversation-id` を省くと直前の会話を引き継ぐ。別の key や別の作業の会話が混ざらないよう、
 *   呼び出しごとに新しい UUID を渡す
 * - 本文に混ざる引用番号 `[1]` は公開本文に不要なので落とす
 */

import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

import { createUtf8Collector } from "./claude-cli-output";

export const NOTEBOOKLM_DEFAULT_NOTEBOOK = "stats47 SEO";
/** 実測: 47 件の県別解説を含む 1 回の回答に約 3 分 */
const NOTEBOOKLM_TIMEOUT_MS = 8 * 60_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** `[1]` `[1, 2]` `[3-5]`。生成する JSON に数値の配列は無いので本文の引用番号だけに当たる */
const CITATION_RE = /[ \t]*\[\d+(?:\s*[,\-–]\s*\d+)*\]/g;

export class NotebookLmError extends Error {
  constructor(
    readonly kind: "auth" | "empty" | "invalid-output" | "cli",
    message: string,
  ) {
    super(message);
    this.name = "NotebookLmError";
  }
}

export function stripCitations(text: string): string {
  return text.replace(CITATION_RE, "");
}

export function buildNotebookLmAskArgs(
  notebookId: string,
  prompt: string,
  conversationId: string = randomUUID(),
): string[] {
  return ["ask", "-n", notebookId, "-c", conversationId, "--json", prompt];
}

/** `ask --json` の stdout から回答本文を取り出す。CLI は失敗を exit 0 + `error: true` で返すことがある */
export function parseNotebookLmAnswer(stdout: string): string {
  let parsed: { error?: boolean; code?: string; message?: string; answer?: unknown };
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw new NotebookLmError("invalid-output", `ask の出力が JSON でない: ${stdout.slice(0, 200)}`);
  }
  if (parsed.error === true) {
    const message = `${parsed.code ?? ""} ${parsed.message ?? ""}`.trim();
    throw new NotebookLmError(/auth|login/i.test(message) ? "auth" : "cli", message);
  }
  const answer = typeof parsed.answer === "string" ? stripCitations(parsed.answer).trim() : "";
  if (!answer) throw new NotebookLmError("empty", "回答が空");
  return answer;
}

/** ノートブックの ID か題名を ID に解決する (題名は完全一致のみ) */
export function pickNotebookId(listStdout: string, idOrTitle: string): string {
  const parsed = JSON.parse(listStdout) as { notebooks?: Array<{ id: string; title: string }> };
  const hit = parsed.notebooks?.find((n) => n.id === idOrTitle || n.title === idOrTitle);
  if (!hit) throw new NotebookLmError("cli", `ノートブックが見つからない: ${idOrTitle}`);
  return hit.id;
}

function runNotebookLm(args: string[]): Promise<string> {
  const wrapper = path.join(homedir(), "bin", "notebooklm");
  const bin = (existsSync(wrapper) ? wrapper : "notebooklm");
  return new Promise((resolve, reject) => {
    const proc = spawn(bin, args, {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      timeout: NOTEBOOKLM_TIMEOUT_MS,
    });
    const out = createUtf8Collector();
    const err = createUtf8Collector();
    proc.stdout.on("data", (d: Buffer) => out.push(d));
    proc.stderr.on("data", (d: Buffer) => err.push(d));
    proc.on("error", (e) => reject(new NotebookLmError("cli", `spawn error: ${e.message}`)));
    proc.on("close", (code) => {
      const stdout = out.end();
      const stderr = err.end();
      if (code === 0) return resolve(stdout);
      const detail = (stderr || stdout).slice(0, 300) || "timeout";
      reject(
        new NotebookLmError(
          /Authentication expired|notebooklm login/i.test(detail) ? "auth" : "cli",
          `notebooklm exit ${code}: ${detail}`,
        ),
      );
    });
  });
}

const notebookIds = new Map<string, string>();

export async function askNotebookLm(
  prompt: string,
  notebook: string = NOTEBOOKLM_DEFAULT_NOTEBOOK,
): Promise<string> {
  let id = UUID_RE.test(notebook) ? notebook : notebookIds.get(notebook);
  if (!id) {
    id = pickNotebookId(await runNotebookLm(["list", "--json"]), notebook);
    notebookIds.set(notebook, id);
  }
  return parseNotebookLmAnswer(await runNotebookLm(buildNotebookLmAskArgs(id, prompt)));
}

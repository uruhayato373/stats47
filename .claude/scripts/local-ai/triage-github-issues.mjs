#!/usr/bin/env node
// open な GitHub issue を絞り込み、Claude が読む前のダイジェストを作る。
// 仕分け (機械アラートか・人の判断が要るか) はラベルから決定的に行い、
// ローカル LLM (Ollama) には本文の一行要約だけを任せる。判定は LLM に任せない。
//
// 使い方: node .claude/scripts/local-ai/triage-github-issues.mjs [--limit 100] [--model qwen3:8b] [--no-llm]
// 要約は本文の sha256 をキーに ${TMPDIR:-/tmp}/stats47-issue-summary-cache.json へ保存する (本文が変わらなければ再要約しない)。
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const LIMIT = Number(opt('--limit', '100'));
const MODEL = opt('--model', 'qwen3:8b');
const USE_LLM = !args.includes('--no-llm');
const OLLAMA = process.env.OLLAMA_HOST ?? 'http://localhost:11434';
const CACHE = join(process.env.TMPDIR ?? tmpdir(), 'stats47-issue-summary-cache.json');

// 決定的な仕分け。人の判断が要るのは、機械アラート以外 (改修・バグ・データ源の提案)。
export function classify(labels) {
  const names = labels.map((l) => l.name);
  if (names.includes('bug')) return { kind: 'bug', human: true };
  if (names.includes('enhancement')) return { kind: 'enhancement', human: true };
  if (names.some((n) => n === 'auto-generated' || n.endsWith('-alert'))) {
    return { kind: names.find((n) => n.endsWith('-alert')) ?? 'auto-generated', human: false };
  }
  return { kind: names[0] ?? 'unlabeled', human: true };
}

async function summarize(issue, cache) {
  const body = (issue.body ?? '').slice(0, 1500);
  const key = createHash('sha256').update(issue.title + body).digest('hex');
  if (cache[key]) return cache[key];
  const res = await fetch(`${OLLAMA}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      think: false,
      options: { temperature: 0 },
      messages: [
        { role: 'system', content: '次の GitHub issue の本文を、何が起きていて何を求めているかが分かる日本語 1 文 (60 字以内) に要約する。要約文だけを出力する。' },
        { role: 'user', content: `${issue.title}\n\n${body}` },
      ],
    }),
  });
  if (!res.ok) throw new Error(`ollama ${res.status}`);
  const text = (await res.json()).message.content.trim().replace(/\s+/g, ' ');
  cache[key] = text;
  return text;
}

const issues = JSON.parse(
  execFileSync('gh', ['issue', 'list', '--state', 'open', '--limit', String(LIMIT),
    '--json', 'number,title,labels,body,updatedAt,comments'], { encoding: 'utf8' }),
);

const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const now = Date.now();
const rows = [];
for (const issue of issues) {
  const { kind, human } = classify(issue.labels);
  let summary = '';
  if (USE_LLM) {
    try {
      summary = await summarize(issue, cache);
    } catch (e) {
      summary = `(要約失敗: ${e.message})`;
    }
  }
  rows.push({
    number: issue.number,
    human,
    kind,
    ageDays: Math.floor((now - Date.parse(issue.updatedAt)) / 86400000),
    comments: issue.comments.length,
    title: issue.title,
    summary,
  });
}
if (USE_LLM) writeFileSync(CACHE, JSON.stringify(cache));

rows.sort((a, b) => Number(b.human) - Number(a.human) || a.ageDays - b.ageDays);
const section = (title, list) => {
  console.log(`\n## ${title} (${list.length})`);
  for (const r of list) {
    console.log(`- #${r.number} [${r.kind}] 更新${r.ageDays}日前・コメント${r.comments} ${r.title}`);
    if (r.summary) console.log(`  → ${r.summary}`);
  }
};
console.log(`open issue ${rows.length} 件 (要約モデル: ${USE_LLM ? MODEL : 'なし'}。仕分けはラベルによる決定的規則)`);
section('人の判断が要る', rows.filter((r) => r.human));
section('機械アラート (ラベルで判定。内容の緊急度は要約を参照)', rows.filter((r) => !r.human));

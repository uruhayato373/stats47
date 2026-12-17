#!/usr/bin/env node
/**
 * collect-run.mjs — 取得 1 回の結果を、段ごとに分けて記録し、読む。
 *
 * 「取り直しが成功した」を 1 つの成否にすると、取得できたのに保存や反映で落ちた回を成功と出してしまう。
 * 段は、取得 (取得元と範囲ごと) → 証跡の保管 (R2) → 記録の書き込み → 台帳 → commit → push → 失敗の Issue の更新 の順。
 * 同じ回かどうかは runId だけで決める。時刻や過去の成功からは推測しない。
 *
 * commit か push の手前で止まった回は、取得の記録が専用 clone に残る。PENDING_FILE がその目印で、
 * measurement-collect-local.sh --resume がログインも取得もやり直さずに続きから反映する。
 *
 * CLI (measurement-collect-local.sh が呼ぶ): collect-run.mjs --root PATH --clone PATH --run-id ID <段> <結果>
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordAuthEvent } from './auth-events.mjs';
import { MEASUREMENT_SCOPES } from './session-states.mjs';

/** サービスの出来事と混ざらないよう、回そのものの出来事にはこの名前を付ける */
export const RUN_SOURCE = '_run';
export const STAGES = { summarize: '記録の書き込み', ledger: '収益の台帳', commit: 'Git への commit', push: 'GitHub への push', notice: '失敗の Issue の更新' };
export const PENDING_FILE = '.local/measurement-pending.json';
export const measurementClone = (env = process.env) => env.STATS47_MEASUREMENT_CLONE || join(homedir(), 'stats47-measurement');

/** 取得か監査が clone を使っている最中か。取得の途中は反映待ちの目印があって当たり前なので、止まったとは数えない */
export function cloneBusy(clone = measurementClone()) {
  try { process.kill(Number(readFileSync(join(clone, '.local/clone.lock/pid'), 'utf8')), 0); return true; } catch { return false; }
}

export function readPending(clone = measurementClone()) {
  const file = join(clone, PENDING_FILE);
  if (!existsSync(file)) return null;
  try {
    const { runId, stage, at } = JSON.parse(readFileSync(file, 'utf8'));
    if (stage in STAGES) return { runId: String(runId), stage, at };
  } catch { /* 下へ */ }
  return { runId: null, stage: 'commit', at: null }; // 書きかけで止まった目印。中身を読めなくても「残っている」ことは捨てない
}

/** 段の結果を残し、反映が終わっていない間だけ目印を置く */
export function recordStage({ root, clone, runId, stage, outcome, now = new Date().toISOString() }) {
  if (!(stage in STAGES)) throw new Error(`unknown_stage: ${stage}`);
  recordAuthEvent(root, { source: RUN_SOURCE, kind: 'stage', scope: stage, outcome, runId, at: now });
  const file = join(clone, PENDING_FILE);
  const next = outcome !== 'ok' ? stage : { summarize: 'commit', commit: 'push', push: null }[stage];
  // superseded = 後の回の記録が先に反映されていて、この回の分は要らなくなった
  if (stage === 'push' && (outcome === 'ok' || outcome === 'superseded')) rmSync(file, { force: true });
  else if (next && ['commit', 'push'].includes(next)) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ runId, stage: next, at: now })}\n`);
  }
}

/** 取得元 1 つの結果を、範囲ごとの出来事にする。collect-local.mjs が取得の直後に呼ぶ */
export function recordSourceResult(root, item, runId) {
  recordAuthEvent(root, { source: item.source, kind: 'collect', outcome: item.status === 'pass' ? 'ok' : item.code ?? 'failed', runId });
  const revenue = MEASUREMENT_SCOPES[item.source]?.revenue;
  if (revenue) {
    const value = item.quality?.[revenue.field] ?? null;
    recordAuthEvent(root, { source: item.source, kind: 'collect', scope: 'revenue', outcome: value === 'pass' ? 'ok' : value ?? item.code ?? 'failed', runId });
  }
  // 取得を始める前に止まった回 (セッションを取り出せないなど) は、保管するものが無い。保管の失敗に数えない
  if (item.status === 'pass' || item.evidence?.sha256 || item.collectionAttempted) recordAuthEvent(root, { source: item.source, kind: 'vault', outcome: item.evidence?.sha256 ? 'ok' : 'failed', runId });
}

/**
 * 1 回の結果をまとめる純粋関数。ok は、対象の全範囲の取得・保管・記録・反映がすべて確かめられたときだけ true。
 * 記録の無い段は成功にしない。
 * @param {any[]} events
 * @param {string} runId
 * @param {string[]} targets 今回取り直した取得元
 */
export function runResult(events, runId, targets) {
  const mine = events.filter((e) => e.runId === runId);
  const last = (source, kind, scope = undefined) => mine.filter((e) => e.source === source && e.kind === kind && e.scope === scope).at(-1)?.outcome ?? null;
  const scopes = targets.flatMap((source) => {
    const def = MEASUREMENT_SCOPES[source];
    return [{ source, scope: null, label: def?.main ?? null, outcome: last(source, 'collect') },
      ...(def?.revenue ? [{ source, scope: 'revenue', label: def.revenue.label, outcome: last(source, 'collect', 'revenue') }] : [])];
  });
  const vault = targets.map((source) => ({ source, outcome: last(source, 'vault') }));
  const stages = Object.fromEntries(Object.keys(STAGES).map((id) => [id, last(RUN_SOURCE, 'stage', id)]));
  const problems = [
    ...scopes.filter((s) => s.outcome !== 'ok').map((s) => `${s.source}${s.label ? ` の${s.label}` : ''}の取得: ${s.outcome ?? '結果の記録が無い'}`),
    ...vault.filter((v) => v.outcome !== 'ok' && (v.outcome !== null || last(v.source, 'collect') === 'ok')).map((v) => `${v.source} の証跡の保管 (R2): ${v.outcome ?? '結果の記録が無い'}`),
    ...['summarize', 'ledger', 'commit', 'push'].filter((id) => stages[id] !== 'ok').map((id) => `${STAGES[id]}: ${stages[id] ?? '結果の記録が無い'}`),
  ];
  const collected = scopes.every((s) => s.outcome === 'ok');
  return { runId, collected, saved: vault.every((v) => v.outcome === 'ok') && stages.summarize === 'ok', published: stages.commit === 'ok' && stages.push === 'ok',
    scopes, vault, stages, problems, ok: problems.length === 0, noticeFailed: stages.notice !== null && stages.notice !== 'ok' };
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const take = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
  const root = take('--root'), clone = take('--clone'), runId = take('--run-id');
  const [stage, outcome] = args;
  if (!root || !clone || !runId || !(stage in STAGES) || !outcome) { console.error('Usage: collect-run.mjs --root PATH --clone PATH --run-id ID <段> <結果>'); process.exitCode = 2; }
  else recordStage({ root, clone, runId, stage, outcome });
}

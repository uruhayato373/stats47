import { classifyPrQualityPaths } from "../ci/plan-pr-quality.mjs";
import { weeksOfMonth } from "./review-cadence.mjs";
import { isoWeekOf, isoWeekRange, jstDateOf } from "../metrics/periods.mjs";

// この順序はチーム内の既定順。原票の状態・施策の効果はそれぞれの正本で判定する。
export const tasks = {
  P0: "先行施策・対象・担当の照合",
  A1: "CTR改善候補100ページ",
  A3: "検索流入が減った268件の残り",
  A2: "年・図表の更新38本の残り",
  A4: "既存ブログの検索意図と本文",
  A5: "記事競合122組と追加検出",
  B1: "サイト内リンク全体",
  B2: "ランキングから関連記事",
  B3: "テーマと都道府県の回遊",
  B4: "主要ページのUIと計測",
  C1: "市区町村100企画",
  C2: "独自分析50企画",
  C3: "ランキング指標の実装",
  C4: "有料商品20企画の需要と制作",
  C5: "新しいデータ源",
  Z0: "統合・自動化・検収",
};
// 通常の承認、公開日や効果測定の到来は実装を止める理由に含めない。
export const blockReasons = ["source", "access", "technical", "accuracy", "rights", "external", "capacity"];
const lanes = ["A", "B", "C"];
const work = Object.keys(tasks).filter(id => lanes.includes(id[0]));

// Z0 固有の追加候補だけを選ぶ。個別機能の検査は変更内容と担当の検査記録から決める。
export function growthChecks(paths) {
  const files = [...new Set(paths)];
  if (!files.length) return { count: 0, local: [], prFlags: [] };
  const touches = pattern => files.some(f => pattern.test(f));
  const local = [];
  if (touches(/\.(md|mdx)$/i) || touches(/^\.claude\/config\/docs-/)) {
    local.push("npm run docs:fix", "npm run docs:check");
  }
  if (touches(/^(data\/|config\/(datasets\.mjs|schema\/)|\.claude\/state\/|\.claude\/scripts\/lib\/check-datasets)/)) {
    local.push("npm run check-datasets");
  }
  const review = touches(/^\.claude\/(?:config\/review-wiring\.json|skills\/management\/(?:weekly|monthly)-(?:review|plan)\/)/)
    || touches(/\/management\/(?:__tests__\/)?(?:check-)?review-cadence(?:\.test)?\.mjs$/);
  if (review || touches(/\/(?:stats47-)?growth-queue(?:\.test)?\.(mjs|md)$|^config\/schema\/agent\.growth-queue\.schema\.json$/)) {
    local.push("npm run growth:test");
  }
  if (review) local.push("npm run review-cadence:test");
  const ci = classifyPrQualityPaths(files);
  return { count: files.length, local, prFlags: Object.keys(ci).filter(key => ci[key]) };
}

export function weeksIn(period) {
  if (/^\d{4}-W\d{2}$/.test(period)) {
    if (isoWeekOf(isoWeekRange(period).sunday) === period) return [period];
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw Error("対象は YYYY-Www または YYYY-MM");
  return weeksOfMonth(period);
}

export function focusFrom(text) {
  const line = text.match(/^growth-focus: (.+)$/m)?.[1];
  return [...new Set((line ?? "").split(/\s+/).filter(id => work.includes(id)))].slice(0, 2);
}

export function board(events, _today, focus = []) {
  const last = new Map(events.map(e => [e.id, e]));
  const rows = Object.entries(tasks).map(([id, title]) => {
    const e = last.get(id);
    // 旧履歴の wait は日付を問わず再着手できる。過去の記録は書き換えない。
    const state = !e || ["reopen", "wait"].includes(e.action) ? "ready"
      : e.action === "done" ? "done"
      : e.action === "block" ? "blocked"
      : e.action === "partial" ? "partial" : "running";
    return { id, title, state, ...e };
  });
  const eligible = rows.filter(r => r.state === "ready");
  const blocked = rows.filter(r => r.state === "blocked").map(r => r.id);
  const done = id => last.get(id)?.action === "done";
  const next = [];
  if (!done("P0")) {
    if (eligible.some(r => r.id === "P0")) next.push("P0");
  } else if (work.every(id => done(id) || blocked.includes(id))) {
    if (eligible.some(r => r.id === "Z0")) next.push("Z0");
  } else {
    for (const lane of lanes) {
      if (rows.some(r => r.id[0] === lane && r.state === "running")) continue;
      const choices = eligible.filter(r => r.id[0] === lane);
      const chosen = focus.find(id => choices.some(r => r.id === id))
        ?? choices[0]?.id;
      if (chosen) next.push(chosen);
    }
  }
  return { rows, next, blocked, resume: rows.filter(r => r.state === "running").map(r => r.id) };
}

export function advance(events, event, focus = []) {
  const { id, action, at, note, reason, commit } = event;
  const today = jstDateOf(at);
  const { rows, next, resume, blocked } = board(events, today, focus);
  const row = rows.find(r => r.id === id);
  if (!row || !note?.trim()) throw Error("工程IDと根拠・次の一手が必要");
  if (events.length && at < events.at(-1).at) throw Error("履歴の時刻が逆転");
  if (action === "wait" || "until" in event) throw Error("日付待ちは廃止。実装・検査を進め、効果は事後評価");
  if (action === "start") {
    if (!next.includes(id)) throw Error("着手不可。再開対象と先行工程を確認");
  } else if (action === "reopen") {
    if (!blocked.includes(id) && !(work.includes(id) && row.state === "done")) throw Error("再開対象は実行不能または検収済みの A〜C");
    if (resume.includes("Z0")) throw Error("統合中は再開不可");
  } else if (!["save", "block", "done", "partial"].includes(action) || !resume.includes(id)) {
    throw Error("実行中の工程だけ更新可能");
  }
  if (action === "block" && !blockReasons.includes(reason)) throw Error("実行不能の理由は " + blockReasons.join(" / "));
  if (action === "partial" && (id !== "Z0" || !blocked.length)) throw Error("一部統合は実行不能の工程が残るZ0のみ");
  if (action === "done" && id === "Z0" && blocked.length) throw Error("未解決あり。実装可能分を partial で記録");
  if (["done", "partial"].includes(action) && !/^[a-f0-9]{40}$/.test(commit ?? "")) throw Error("検収のコミットが必要");
  const result = [...events, event];
  if (action === "reopen" && work.includes(id) && rows.find(r => r.id === "Z0").state !== "ready") {
    result.push({ id: "Z0", at, action, note: id + " の再開に伴い再検収" });
  }
  return result;
}

export function periodReport(events, period) {
  const weeks = weeksIn(period);
  const isWeek = period.includes("W");
  const end = isWeek ? isoWeekRange(period).sunday : period + "-31";
  const included = events.filter(e => jstDateOf(e.at) <= end);
  const changes = included.filter(e => isWeek ? isoWeekOf(jstDateOf(e.at)) === period : jstDateOf(e.at).startsWith(period));
  const closed = board(included, end).rows.filter(r => r.state === "done" && changes.some(e => e.id === r.id && e.action === "done"));
  return { weeks, changes, closed };
}

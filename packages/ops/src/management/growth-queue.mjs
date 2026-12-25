import { weeksOfMonth } from "./review-cadence.mjs";
import { addDays, isoWeekOf, isoWeekRange, jstDateOf } from "../metrics/periods.mjs";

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
  C3: "ランキング指標の選定",
  C4: "有料商品20企画の需要",
  C5: "新しいデータ源",
  Z0: "統合・自動化・検収",
};
const lanes = ["A", "B", "C"];
const work = Object.keys(tasks).filter(id => lanes.includes(id[0]));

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

export function board(events, today, focus = []) {
  const last = new Map(events.map(e => [e.id, e]));
  const rows = Object.entries(tasks).map(([id, title]) => {
    const e = last.get(id);
    const state = !e || e.action === "reopen" ? "ready"
      : e.action === "done" ? "done"
      : e.action === "wait" ? (today >= e.until ? "due" : "waiting") : "running";
    return { id, title, state, ...e };
  });
  const eligible = rows.filter(r => ["ready", "due"].includes(r.state));
  const done = id => last.get(id)?.action === "done";
  const next = [];
  if (!done("P0")) {
    if (eligible.some(r => r.id === "P0")) next.push("P0");
  } else if (work.every(done)) {
    if (eligible.some(r => r.id === "Z0")) next.push("Z0");
  } else {
    for (const lane of lanes) {
      if (rows.some(r => r.id[0] === lane && r.state === "running")) continue;
      const choices = eligible.filter(r => r.id[0] === lane);
      const chosen = focus.find(id => choices.some(r => r.id === id))
        ?? choices.find(r => r.state === "due")?.id ?? choices[0]?.id;
      if (chosen) next.push(chosen);
    }
  }
  return { rows, next, resume: rows.filter(r => r.state === "running").map(r => r.id) };
}

export function advance(events, event, focus = []) {
  const { id, action, at, note, until, commit } = event;
  const today = jstDateOf(at);
  const { rows, next, resume } = board(events, today, focus);
  const row = rows.find(r => r.id === id);
  if (!row || !note?.trim()) throw Error("工程IDと根拠・次の一手が必要");
  if (events.length && at < events.at(-1).at) throw Error("履歴の時刻が逆転");
  if (action === "start") {
    if (!next.includes(id)) throw Error("着手不可。再開対象と先行工程を確認");
  } else if (action === "reopen") {
    if (!work.includes(id) || row.state !== "done" || resume.includes("Z0")) throw Error("再開対象は検収済みの A〜C のみ");
  } else if (!["save", "wait", "done"].includes(action) || !resume.includes(id)) {
    throw Error("実行中の工程だけ更新可能");
  }
  if (action === "wait" && (!until || addDays(until, 0) !== until || until <= today)) throw Error("次回確認日は翌日以降");
  if (action === "done" && !/^[a-f0-9]{40}$/.test(commit ?? "")) throw Error("検収のコミットが必要");
  const result = [...events, event];
  if (action === "reopen" && rows.find(r => r.id === "Z0").state !== "ready") {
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

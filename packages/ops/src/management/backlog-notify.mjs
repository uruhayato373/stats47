/**
 * 作業の流れの Slack 通知の組み立て (純関数)。送信と送信済みの記録は入口 (.claude/scripts/backlog-loop/notify-slack.mjs) が持つ。
 *
 * - Slack は知らせるだけで、正本にしない。数は readStatus (backlog-kpi.cjs) のものをそのまま使う。
 * - 種類は 3 つ: 判断の依頼・週次の報告・障害 (優先段 🔴 の不具合)。同じ内容は同じキーになり、2 回は送らない。
 * - カードの本文は送らない。送るのは題名・ID・期日・枚数だけで、題名に金額・連絡先・鍵らしい文字列があれば ID だけにする。
 */

/** 種類 → webhook の環境変数とチャンネル (チャンネルは webhook 側で決まる。ここは説明用) */
export const CHANNELS = {
  decisions: { env: "SLACK_WEBHOOK_DECISIONS", channel: "#stats47-判断待ち" },
  weekly: { env: "SLACK_WEBHOOK_WEEKLY", channel: "#stats47-週次報告" },
  incidents: { env: "SLACK_WEBHOOK_INCIDENTS", channel: "#stats47-障害" },
};

/** 1 通に並べる作業の上限 (判断の依頼は集計側が 5 件に絞る) */
const ITEMS_MAX = 10;

const SENSITIVE = [
  /[\w.+-]+@[\w-]+\.[\w.-]+/, // 連絡先
  /[¥￥]\s*[\d,]+|[\d,.]+\s*(?:万|億)?円/, // 金額
  /https?:\/\/\S+/, // 署名付き URL・管理画面
  /\b(?:xox[abprs]-|gh[opsu]_|github_pat_|sk-|AKIA|AIza)\S+/, // 既知の形の鍵
  /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[a-z])[A-Za-z0-9_-]{32,}\b/, // 長い乱数列
  /秘密|脆弱|インジェクション|資格情報|認証情報|トークン|パスワード/, // 直っていない弱点や鍵の話
];
export const isSensitive = (text) => SENSITIVE.some((re) => re.test(text));

/** Slack の記法と @channel などの呼び出しを無効にする */
const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const item = (c) => {
  const title = isSensitive(c.title) ? "(題名は台帳で確認)" : escape(c.title);
  return `• ${title} \`${c.id}\`${c.due ? `（期日 ${c.due}）` : ""}`;
};
const list = (cards) => [
  ...cards.slice(0, ITEMS_MAX).map(item),
  ...(cards.length > ITEMS_MAX ? [`ほか ${cards.length - ITEMS_MAX} 件`] : []),
];

/**
 * 通知の案を作る。送る中身が無い種類は出さない。
 * @param {any} status readStatus の戻り値
 * @param {{formatKpiValue:(kpi:any)=>string, week:string}} options week は終わった週 (YYYY-Www)
 * @param {string[]} sentKeys 送信済みのキー
 * @returns {Array<{kind:string, keys:string[], text:string}>} keys は送れたときに記録するキー
 */
export function buildNotifications(status, { formatKpiValue, week }, sentKeys = []) {
  const sent = new Set(sentKeys);
  const out = [];

  const { shown, total } = status.now.decisions;
  // 新しい依頼が 1 件でも入ったときだけ送る。残りの催促は週次の報告に任せる
  const decisionKeys = shown.map((c) => `decisions:${c.id}`);
  if (decisionKeys.some((key) => !sent.has(key))) {
    out.push({
      kind: "decisions",
      keys: decisionKeys.filter((key) => !sent.has(key)),
      text: [`*判断の依頼 ${shown.length} 件* (待ちは全部で ${total} 件)`, ...list(shown), "可否は Claude Code のセッションで伝えてください。"].join("\n"),
    });
  }

  // 障害は 1 枚ごとに 1 回。同じ回に見つかった分は 1 通にまとめる
  const fresh = status.now.critical.filter((c) => !sent.has(`incidents:${c.id}`));
  if (fresh.length) {
    out.push({
      kind: "incidents",
      keys: fresh.map((c) => `incidents:${c.id}`),
      text: [`*優先度の高い不具合 ${fresh.length} 件*`, ...list(fresh)].join("\n"),
    });
  }

  const weeklyKey = `weekly:${week}`;
  const result = status.flow.outcomes.find((r) => r.week === week);
  const filed = status.flow.weeks.find((r) => r.week === week)?.filed;
  if (result && !sent.has(weeklyKey)) {
    out.push({
      kind: "weekly",
      keys: [weeklyKey],
      text: [
        `*${week} の作業の流れ*`,
        `起票 ${filed}・実装完了 ${result.delivered}・整理 ${result.cleanup + result.other}・統合 ${result.merged}・見送り ${result.dropped}`,
        `進行中 ${status.now.wip.length} / 上限 ${status.limits.wip}・期限超過 ${status.now.overdue.length}・長期滞留 ${status.now.aged.length}・オーナーの操作待ち ${status.now.ownerActions.length}・判断待ち ${total}`,
        ...status.kpis.filter((k) => k.ok === false).map((k) => `• 未達: ${k.label} ${formatKpiValue(k)}（目標 ${k.goal}）`),
      ].join("\n"),
    });
  }
  return out;
}

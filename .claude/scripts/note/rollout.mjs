// 計画と制作依頼を標準出力に返す。外部送信、公開承認、記事台帳への追記はしない。
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { readNoteRollout } from "../../../packages/ops/src/products/lib/note-rollout.mjs";

const { values } = parseArgs({ options: { json: { type: "boolean" }, key: { type: "string" } } });
const r = readNoteRollout(fileURLToPath(new URL("../../../", import.meta.url)));
const show = (value) => value == null ? "未計測" : value + "閲覧";
const summary = [
  "note 配信計画（非公開・送信なし）",
  r.period ? r.period.start + "〜" + r.period.end + (r.complete ? "" : " 一部欠測") : "計測なし",
  r.membership,
  "商品導線の点検 " + (r.productChecks.join("・") || "対象なし") + " ／ 非公開で書ける連載 " + (r.nextWriting ?? "なし"),
  "次の無料記事 " + (r.nextFree ?? "なし") + " ／ 次の連載 " + (r.nextLesson ?? "なし"),
];
if (values.json) {
  console.log(JSON.stringify(r, null, 2));
} else if (values.key) {
  const c = r.ideas.find((x) => x.key === values.key || x.productId === values.key || x.memberKey === values.key);
  const l = r.lessons.find((x) => x.key === values.key);
  if (!c && !l) throw Error("一覧の企画キーか商品IDを指定してください");
  if (c) {
    console.log([
      ...summary, "", c.productId + " " + c.product, "対象　" + c.buyer,
      "関連記事　" + c.related.title + "（" + show(c.views) + "） " + (c.related.url ?? "要確認"),
      "無料note　" + c.key + " " + c.free.state + "／" + c.action, c.draft ?? "",
      "作成例　" + c.outcome, "指標　" + c.metrics.map((m) => m.title + "（" + m.year + "・" + m.unit + "）").join("、"),
      "見本 " + c.exampleVersion + " ／ 販売版 " + c.version + "。図・出典・利用条件は現行版で照合する。",
      "商品ページの購入案内（" + (r.week ?? "未計測") + "） 表示 " + (c.impressions ?? "未計測") + " ／ noteへ " + (c.clicks ?? "未計測"),
      "販売 " + (c.units ?? "未計測") + "（" + (c.salesPeriod ?? "期間未確認") + "）。" + c.feedback,
      "商品改訂で検討する課題（設計時点）　" + (c.productIdea ?? "未登録"),
      "購入で省きたい作業（仮説）　" + c.saved.join("、"), ...c.caveats,
      "会員実習案　" + c.memberKey + " " + c.practice.state + "／" + c.member, "掲示板　" + c.question,
      "掲示板の要望と照合してから実習を採用。既存の販売添付・価格は変えない。",
    ].join("\n"));
  } else {
    console.log([...summary, "", l.key + " " + l.state, l.topic, l.action, ...l.gates,
      l.deliverable, "掲示板　" + l.question, "会員限定。原本は private R2。実在の職場情報、秘密、個人情報を使用しない。"].join("\n"));
  }
  console.log("既存下書きは同じキーで再開。公開済みは観測のみ。内容・表紙・対象範囲と個別承認を照合。無料記事は /publish-note、会員記事は既存の下書きと限定範囲を本人と照合。公開後はURLと閲覧範囲を再確認する。");
} else {
  console.log(summary.join("\n"));
  for (const l of r.lessons) console.log([l.key, l.topic, l.state, l.action, ...l.gates].join(" ｜ "));
  for (const c of r.ideas) console.log([c.productId, c.headline, "関連記事 " + show(c.views), c.free.state, c.action].join(" ｜ "));
  console.log(...r.excluded);
  for (const d of r.discover) console.log("未採用の題材", show(d.views), d.title, d.key);
  console.log("制作案　npm run -s note:rollout -- --key <企画キーまたは商品ID>　／　全件 --json");
}
if (r.failures.length) {
  console.error(r.failures.join("\n"));
  process.exitCode = 1;
}

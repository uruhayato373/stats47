// 同じ作業ツリーで2つのクライアントが使う。企画の採用は公開の承認を兼ねない。
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";
import { datasetPath } from "../../../../config/datasets.mjs";
import lock from "./file-lock.cjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const read = file => JSON.parse(readFileSync(file, "utf8"));
const validate = new Ajv({ allErrors: true }).compile(read(join(root, "config/schema/business.ideas.schema.json")));
const actors = ["codex", "claude"];
const version = ({ proposal, by, at }) => createHash("sha256").update(JSON.stringify([proposal, by, at])).digest("hex");
const requireThat = (ok, message) => { if (!ok) throw new Error(message); };

function status(row) {
  if (!row.review) return "review";
  if (row.review.decision !== "accept") return row.review.decision;
  if (!row.proposal.met) return "hold";
  if (row.result) return "done";
  return row.owner ? "claimed" : "ready";
}

function check(db, dir) {
  requireThat(validate(db), JSON.stringify(validate.errors));
  const ids = new Set(), titles = new Set();
  for (const row of db.ideas) {
    const { id, title, source } = row.proposal;
    const key = title.normalize("NFKC").replace(/[\s\p{P}]/gu, "").toLowerCase();
    requireThat(key && !ids.has(id) && !titles.has(key), "IDまたは題名が重複・空欄: " + id);
    ids.add(id);
    titles.add(key);
    requireThat(existsSync(join(dir, source)), "分析記録なし: " + source);
    if (row.review) {
      requireThat(row.by !== row.review.by, "自己審査は不可");
      requireThat(row.review.version === version(row), "審査時と企画が違います: " + id);
    }
    requireThat(!row.owner || (row.review?.decision === "accept" && row.proposal.met), "未採用の担当取得は不可");
    requireThat(!row.result || row.owner, "担当なしの完了は不可");
  }
}

/** @param {string} dir @param {string[]} args @param {any} [input] */
export function ideas(dir, args, input = null) {
  const [action = "list", actor, id, expected] = args;
  const file = join(dir, datasetPath("business.ideas"));
  const load = () => {
    const db = read(file);
    check(db, dir);
    return db;
  };
  if (action === "list") {
    return load().ideas.map(row => ({ id: row.proposal.id, title: row.proposal.title, status: status(row),
      by: row.by, reviewer: row.review?.by ?? actors.find(x => x !== row.by), owner: row.owner,
      version: version(row), gate: row.proposal.gate, result: row.result }));
  }
  if (action === "handoff") {
    return load().ideas.filter(row => status(row) === "ready").map(row => ({
      ...row, version: version(row), scope: "制作候補のみ。公開・予約・外部保存・課金変更の承認なし",
    }));
  }
  requireThat(actors.includes(actor), "担当は codex または claude");
  if (action === "packet") {
    // 評価と採用順位は渡さない。相手には同じ版の事実と反証材料を渡す。
    return load().ideas.filter(row => status(row) === "review" && row.by !== actor && (!id || row.proposal.id === id))
      .map(row => ({ version: version(row), ...row.proposal }));
  }
  return lock.withFileLock(file, () => {
    const db = load();
    const now = new Date().toISOString();
    const find = key => db.ideas.find(row => row.proposal.id === key);
    if (action === "propose") {
      requireThat(Array.isArray(input) && input.length, "提案は空でないJSON配列");
      for (const proposal of input) db.ideas.push({ by: actor, at: now, proposal });
    } else if (action === "review") {
      requireThat(Array.isArray(input) && input.length, "審査は空でないJSON配列");
      for (const { id: key, ...review } of input) {
        const row = find(key);
        requireThat(row && status(row) === "review", "審査待ちではありません: " + key);
        row.review = { ...review, by: actor, at: now };
      }
    } else {
      const row = find(id);
      requireThat(row && expected === version(row), "IDか版が違います。list を再取得してください");
      if (action === "revise") {
        requireThat(!row.owner && input?.id === id, "担当中の変更またはID変更は不可");
        requireThat(JSON.stringify(input) !== JSON.stringify(row.proposal), "変更なし");
        db.ideas[db.ideas.indexOf(row)] = { by: actor, at: now, proposal: input };
      } else if (action === "claim") {
        requireThat(status(row) === "ready", "未採用、保留、または担当あり");
        row.owner = actor;
      } else if (action === "release" || action === "finish") {
        requireThat(status(row) === "claimed" && row.owner === actor, "制作担当だけが操作可能");
        if (action === "release") delete row.owner;
        else row.result = input;
      } else throw new Error("不明な操作: " + action);
    }
    check(db, dir);
    lock.writeFileAtomic(file, JSON.stringify(db, null, 2) + "\n");
    return db.ideas.map(row => [row.proposal.id, status(row)]);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    const input = ["propose", "review", "revise", "finish"].includes(args[0]) ? read(0) : null;
    console.log(JSON.stringify(ideas(root, args, input), null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}

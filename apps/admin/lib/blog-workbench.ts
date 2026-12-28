/**
 * 記事を「直す・統合・撤去の候補・伸ばす・様子見」に分ける純関数。根拠は既存の記録 (分析記録の処置・処置の案・検索の減り方・検索成長の候補) だけで、
 * ここで新しい点数は作らない。処置を決めるのは人で、区分は「どこから見るか」の順番を示す。
 */
import type { FitItem } from "./content-coverage";
import { DECLINE_FLAGS, nextStep, type DeclineFlag, type DeclineRow, type DeclineStatus } from "./search-decline";
import type { CandidateRow } from "./search-growth";

export const BLOG_GROUPS = {
  fix: { label: "直す", tone: "warn" },
  merge: { label: "統合・撤去の候補", tone: "bad" },
  grow: { label: "伸ばす", tone: "good" },
  watch: { label: "様子見", tone: "neutral" },
} as const;
export type BlogGroup = keyof typeof BLOG_GROUPS;
export const BLOG_GROUP_KEYS = Object.keys(BLOG_GROUPS) as BlogGroup[];

export interface WorkInput {
  status: DeclineStatus;
  decline?: DeclineRow;
  /** 処置がまだ決まっていない案 */
  fit?: FitItem;
  candidates: readonly CandidateRow[];
}
/** candidate は、その候補を根拠に区分したときだけ入る (詳細を開くため) */
export type Judged = { group: BlogGroup; reason: string; candidate?: CandidateRow };

const SEARCH_FLAGS: readonly DeclineFlag[] = ["impressions", "position", "ctr"];
const FIT_TEXT = { merge: "統合", retire: "撤去", rewrite: "書き直し" } as const;

const fitReason = (fit: FitItem) => `${FIT_TEXT[fit.proposal]}${fit.mergeWith ? `（${fit.mergeWith.replace("blog:", "")} へ）` : ""}: ${fit.signals.join("・")}`;

export function judgeArticle({ status, decline, fit, candidates }: WorkInput): Judged {
  if (status.decision && !status.expired && status.state !== "todo") return { group: "watch", reason: status.decision.text };

  if (fit && fit.proposal !== "rewrite") return { group: "merge", reason: fitReason(fit) };

  if (status.decision) return { group: "fix", reason: nextStep({ flags: [] }, status) };
  if (fit) return { group: "fix", reason: fitReason(fit) };
  const flag = decline?.flags.find((f) => SEARCH_FLAGS.includes(f));
  if (flag) return { group: "fix", reason: `${DECLINE_FLAGS[flag].label}: ${DECLINE_FLAGS[flag].next}` };
  const repair = candidates.find((c) => c.type === "ctr-opportunity" || c.type === "crawled-not-indexed");
  if (repair) return { group: "fix", reason: `${repair.typeLabel}: ${repair.action}`, candidate: repair };

  const grow = candidates.find((c) => c.type === "striking-distance");
  if (grow) return { group: "grow", reason: `${grow.typeLabel}: ${grow.action}`, candidate: grow };

  return { group: "watch", reason: decline?.search.after ? "減りも、伸ばす候補も出ていない" : "直近 28 日の検索の記録が無い" };
}

/** クリックの減りが大きい順、同じなら表示の多い順 */
export function byImpact(a: { delta: number | null; impressions: number | null }, b: { delta: number | null; impressions: number | null }): number {
  return Math.min(a.delta ?? 0, 0) - Math.min(b.delta ?? 0, 0) || (b.impressions ?? 0) - (a.impressions ?? 0);
}

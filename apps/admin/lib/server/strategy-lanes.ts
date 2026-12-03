import "server-only";

import path from "node:path";

import { datasetPath } from "../../../../config/datasets.mjs";
import { projectRoot } from "./project-root";

/**
 * 領域と構え (台帳 business.domain-stances) と、月次・週次・バックログの配線状態。**読み取り専用**。
 *
 * ★判定は自前で持たず `packages/ops/src/management/strategy-lanes.cjs` を共有する。docs:check (DG073〜078) と
 *   同じ実体なので、画面の警告と CI の警告がずれない。.cjs の読み込みは todo.ts と同じ eval("require")。
 */

export type Stance = "攻める" | "維持" | "凍結";
type Tier = "high" | "mid" | "low" | "hold";

interface LibLane {
  order: number;
  /** 領域の id (data/business/domains.json。管理画面の URL の先頭) */
  domain: string;
  name: string;
  stance: Stance;
  /** 表に出す 1 文 (ID・日付・節番号を含まない。検査は strategy-lanes.cjs の displayTextProblems) */
  aim: string;
  gate: string;
  /** 狙いの補足。詳細のパネルにだけ出す */
  notes: string[];
  /** 関連するカード・施策の ID。画面は題名のリンクで出す */
  refs: string[];
  /** 構えと狙いを決めた日と、理由を書いた収益化戦略の節 */
  basis: { decidedOn: string; sections: string[] } | null;
  improvementMetrics: string[];
  /** レーンの構えを変える判断に使う KPI ツリーの id (収益化戦略 §1.1) */
  kpis: string[];
}
interface LibCard {
  id: string | null;
  title: string;
  tier: Tier;
  kind: string | null;
  lane: string | null;
  due: string | null;
  line: number;
}
interface LibRef {
  id: string;
  lane: string | null;
  source: "backlog" | "improvements" | null;
}
interface LibWeeklyItem {
  section: "Must" | "Should" | "Could";
  line: number;
  done: boolean;
  text: string;
  refs: LibRef[];
  lanes: string[];
  status: "aligned" | "off-focus" | "unresolved" | "frozen";
}
interface LibIssue {
  level: "error" | "warning";
  code: string;
  file: string;
  message: string;
}
interface LibBoard {
  lanes: LibLane[];
  focusLanes: string[] | null;
  cards: LibCard[];
  idIndex: Map<string, { lane: string | null; source: string }>;
  weekly: LibWeeklyItem[];
  issues: LibIssue[];
}
type StrategyLanesLib = {
  LANES_LEDGER: string;
  MAX_ACTIVE_IMPROVEMENTS: number;
  laneBoard: (root: string) => LibBoard;
};

let cachedLib: StrategyLanesLib | null = null;
function lib(): StrategyLanesLib {
  if (cachedLib) return cachedLib;
  const abs = path.join(projectRoot(), "packages/ops/src/management/strategy-lanes.cjs");
  const nativeRequire = eval("require") as NodeRequire;
  cachedLib = nativeRequire(abs) as StrategyLanesLib;
  if (!cachedLib) throw new Error(`strategy-lanes.cjs を読み込めません: ${abs}`);
  return cachedLib;
}

export interface LaneCard {
  id: string | null;
  title: string;
  tier: Tier;
  kind: string | null;
  due: string | null;
}

export interface LaneView extends LibLane {
  isFocus: boolean;
  cards: LaneCard[];
  tierCounts: Record<Tier, number>;
  improvementIds: string[];
  weeklyCount: number;
}

export interface StrategyLaneBoard {
  /** 領域と構えの正本 (台帳のパス) */
  source: string;
  lanes: LaneView[];
  focusLanes: string[] | null;
  weekly: LibWeeklyItem[];
  issues: LibIssue[];
  totalCards: number;
  unlanedCards: LaneCard[];
  /** improvements.md の active 施策の上限 (DG080・収益化戦略 §7)。読めなければ null */
  maxActiveImprovements: number | null;
  error?: string;
}

const toLaneCard = (c: LibCard): LaneCard => ({
  id: c.id,
  title: c.title,
  tier: c.tier,
  kind: c.kind,
  due: c.due,
});

export function strategyLaneBoard(): StrategyLaneBoard {
  try {
    const l = lib();
    const board = l.laneBoard(projectRoot());
    const focus = new Set(board.focusLanes ?? []);
    const lanes = board.lanes.map((lane): LaneView => {
      const cards = board.cards.filter((c) => c.lane === lane.name);
      const tierCounts: Record<Tier, number> = { high: 0, mid: 0, low: 0, hold: 0 };
      for (const c of cards) tierCounts[c.tier] += 1;
      const improvementIds = [...board.idIndex.entries()]
        .filter(([, v]) => v.source === "improvements" && v.lane === lane.name)
        .map(([id]) => id);
      return {
        ...lane,
        isFocus: focus.has(lane.name),
        cards: cards.map(toLaneCard),
        tierCounts,
        improvementIds,
        weeklyCount: board.weekly.filter((w) => w.lanes.includes(lane.name)).length,
      };
    });
    return {
      source: l.LANES_LEDGER,
      lanes,
      focusLanes: board.focusLanes,
      weekly: board.weekly,
      issues: board.issues,
      totalCards: board.cards.length,
      unlanedCards: board.cards.filter((c) => !c.lane).map(toLaneCard),
      maxActiveImprovements: l.MAX_ACTIVE_IMPROVEMENTS,
    };
  } catch (e) {
    return {
      source: datasetPath("business.domain-stances"),
      lanes: [],
      focusLanes: null,
      weekly: [],
      issues: [],
      totalCards: 0,
      unlanedCards: [],
      maxActiveImprovements: null,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

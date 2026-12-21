import "server-only";

import { readdirSync } from "node:fs";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { fileExists, mdTableAfter, readJson, readText, statePath, wrap } from "./state-io";
import { GATE_TABLE_DOC } from "./strategy-gates";

/** 商品の台帳の読み込み。build-product-ledger.mjs が作った記録と、人が書く商品戦略の台帳を読む */

export const PRODUCT_LEDGER_PATH = datasetPath("products.ledger");
export const PRODUCT_STRATEGY_PATH = datasetPath("products.strategy");

export type ProductLineSummary = {
  id: string;
  name: string;
  stance: "price-test" | "keep" | "hold" | "stop";
  products: number;
  priceMinYen: number | null;
  priceMaxYen: number | null;
  pageViews: number | null;
  salesYen: number | null;
  nextReviewOn: string;
  reviewDue: boolean;
};

export type ProductLedger = {
  asOf: string;
  notePeriod: { start: string; end: string } | null;
  lines: ProductLineSummary[];
  experiments: { id: string; status: string; reviewOn: string; due: boolean }[];
  products: LedgerItem[];
  unassigned: string[];
  unassignedReasons?: Record<string, string>;
};

export type DevelopmentCandidate = {
  id: string;
  name: string;
  form: "included" | "bundle" | "standalone";
  audience: string;
  output: string;
  check: string;
  sources: { productId: string; exampleId: string }[];
  evaluation?: { verdict: "included" | "bundle" | "standalone" | "hold" | "rejected"; reason: string; reopen?: string };
};

export type ProductStrategy = {
  developmentCandidates?: DevelopmentCandidate[];
  lines: { id: string; audience: string; harm: string; payReason: string; priceRule: string; demandEvidence: string; basis?: { decidedOn: string; sections: string[] } }[];
  agenda: { topic: string; question: string; evidenceNeeded: string }[];
};

export function readProductLedger() {
  return {
    ledger: fileExists(PRODUCT_LEDGER_PATH) ? readJson<ProductLedger>(PRODUCT_LEDGER_PATH) : null,
    strategy: fileExists(PRODUCT_STRATEGY_PATH) ? readJson<ProductStrategy>(PRODUCT_STRATEGY_PATH) : null,
  };
}

/** データ商品として販売管理に載せる主分類 (無料見本・手順教材・書籍は含めない) */
export const DATA_PRODUCT_CLASSES = ["municipality", "theme", "all-in-one", "cross"] as const;
export type ProductClass = (typeof DATA_PRODUCT_CLASSES)[number] | "free-sample";

type LedgerItem = {
  channel: string;
  status: string;
  key: string;
  title: string;
  line: string;
  productId?: string | null;
  productClass?: ProductClass | null;
  pageViews: number | null;
  salesYen: number | null;
};

type Landing = {
  articleKey: string;
  productId: string;
  displayTitle: string;
  useCases: { title: string }[];
  examples: { id: string }[];
};
type Evidence = { productId: string; examples: { id: string; figures: { file: string }[] }[] };

function records<T>(id: string) {
  const dir = datasetDir(id);
  return readdirSync(statePath(dir))
    .filter((name) => name.endsWith(".json"))
    .map((name) => readJson<T>(`${dir}/${name}`));
}

/** 掲載中の商品を起点にする。見本の欠落や重複があっても商品を一覧から落とさない。 */
export function salesExamples(products: LedgerItem[], landings: Landing[], evidence: Evidence[]) {
  return products
    .filter((p) => p.channel === "note" && p.status === "published" && (DATA_PRODUCT_CLASSES as readonly string[]).includes(p.productClass ?? ""))
    .map((product) => {
      const matches = landings.filter((item) => item.articleKey === product.key);
      const item = matches.length === 1 ? matches[0] : undefined;
      const sources = evidence.filter((source) => source.productId === item?.productId);
      const examples = sources.length === 1 ? sources[0].examples : [];
      const ids = new Set(item?.examples.map((example) => example.id));
      const aligned = item && ids.size > 0 && ids.size === item.examples.length && examples.length === ids.size
        && new Set(examples.map((example) => example.id)).size === ids.size
        && examples.every((example) => ids.has(example.id) && example.figures.some((figure) => figure.file));
      return {
        ...product,
        productId: item?.productId,
        exampleIds: aligned ? [...ids] : [],
        name: item?.displayTitle || product.title,
        use: item?.useCases[0]?.title,
        exampleCount: aligned ? examples.length : null,
      };
    });
}

/** 企画の参照先だけを確認する。販売可否、素材の利用許諾、実売は推定しない。 */
export function resolveCandidate(candidate: DevelopmentCandidate, products: ReturnType<typeof salesExamples>) {
  const { form, sources } = candidate;
  const ids = new Set(sources.map((s) => s.productId));
  const issues = new Set<string>();
  if (form === "bundle" && ids.size < 2) issues.add("別の商品が必要");
  if (form === "included" && ids.size !== 1) issues.add("同梱先を一つ指定");
  const seen = new Set<string>();
  const names = new Set<string>();
  for (const { productId, exampleId } of sources) {
    const key = JSON.stringify([productId, exampleId]);
    if (seen.has(key)) issues.add("見本の重複");
    seen.add(key);
    const matches = products.filter((p) => p.productId === productId);
    if (matches.length !== 1) issues.add("元商品を要照合");
    else if (!matches[0].exampleIds.includes(exampleId)) issues.add("作成例を要照合");
    else names.add(matches[0].name);
  }
  return { names: [...names], issues: [...issues] };
}

export function readDataSales(ledger: ProductLedger) {
  const development = wrap(() => {
    const table = mdTableAfter(readText(GATE_TABLE_DOC), /^#### データ商品の開発判断\s*$/);
    if (!table || table.header[0] !== "判断") throw new Error("事業戦略の開発判断を読み取れません。");
    return table;
  });
  const policy = wrap(() => {
    const table = mdTableAfter(readText(GATE_TABLE_DOC), /^#### データ商品の販売手順\s*$/);
    if (!table || table.header[0] !== "工程") throw new Error("事業戦略の販売手順を読み取れません。");
    return table;
  });
  const products = wrap(() => salesExamples(ledger.products, records<Landing>("products.landings"), records<Evidence>("products.landing-evidence")));
  return { development, policy, products };
}

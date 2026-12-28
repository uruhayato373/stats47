/**
 * 問いの台帳 (`data/geo/questions/questions.json`) を読んで型を付ける (GEO-QUESTION-DESIGN-01)。
 * 問いのページの文言・公開の状態・系統は台帳が正本で、画面 (apps/web) はここから引く。
 * 形は同じ場所の JSON Schema、意味の検査は ledger-rules.ts、dataId・metricKey の実在は check-datasets の refs が見る。
 */
import ledgerJson from "../../../../data/geo/questions/questions.json";

export type GeoQuestionFamily = "road" | "rail" | "air";

export interface GeoQuestionEntry {
  readonly slug: string;
  readonly family: GeoQuestionFamily;
  readonly analysisType: string;
  readonly unitOfArea: "municipality" | "prefecture";
  readonly publication: { readonly status: "prototype" | "first"; readonly reason: string };
  /** 公開を判断できない理由になっている不足入力と解除条件 (試作の問い) */
  readonly blockers?: readonly { readonly missingInput: string; readonly unlock: string; readonly checkedAt: string }[];
  /** ページの題 (問いそのもの) */
  readonly question: string;
  readonly lead: string;
  readonly chartTitle: string;
  readonly mapTitle: string;
  readonly method: readonly string[];
  readonly cautions: readonly string[];
  readonly notClaimed: string;
  readonly related: readonly { readonly label: string; readonly href: string }[];
}

export const GEO_QUESTIONS: readonly GeoQuestionEntry[] = ledgerJson.questions as unknown as GeoQuestionEntry[];

/** 系統の表示名と順 (/geo のハブで問いを並べるまとまり) */
export const GEO_QUESTION_FAMILIES: readonly { readonly id: GeoQuestionFamily; readonly label: string }[] = [
  { id: "road", label: "道路" },
  { id: "rail", label: "鉄道" },
  { id: "air", label: "空港" },
];

export function geoQuestionHref(slug: string): string {
  return `/geo/${slug}`;
}

export function findGeoQuestion(slug: string): GeoQuestionEntry | null {
  return GEO_QUESTIONS.find((question) => question.slug === slug) ?? null;
}

/** 公開 (index・canonical・sitemap・導線に出す) するのは status が prototype でない問いだけ */
export function isGeoQuestionPublished(question: Pick<GeoQuestionEntry, "publication">): boolean {
  return question.publication.status !== "prototype";
}

export function publishedGeoQuestions(): GeoQuestionEntry[] {
  return GEO_QUESTIONS.filter(isGeoQuestionPublished);
}

/** 同じ系統で公開中のほかの問い */
export function publishedSiblingQuestions(slug: string): GeoQuestionEntry[] {
  const own = findGeoQuestion(slug);
  if (!own) return [];
  return publishedGeoQuestions().filter((question) => question.family === own.family && question.slug !== slug);
}

/** 公開中の問いのパス (sitemap・広告なしの判定・ハブ) */
export function publishedGeoQuestionPaths(): string[] {
  return publishedGeoQuestions().map((question) => geoQuestionHref(question.slug));
}

/** あわせて見る。ほかの問いのページへのリンクは、公開中のものだけ残す */
export function visibleRelatedLinks(question: GeoQuestionEntry): { label: string; href: string }[] {
  const unpublished = new Set(GEO_QUESTIONS.filter((item) => !isGeoQuestionPublished(item)).map((item) => geoQuestionHref(item.slug)));
  return question.related.filter((item) => !unpublished.has(item.href)).map(({ label, href }) => ({ label, href }));
}

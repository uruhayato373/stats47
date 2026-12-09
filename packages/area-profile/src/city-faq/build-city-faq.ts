import { formatReadableMagnitude, formatUnitForDisplay } from "@stats47/data-configs/unit";
import {
  municipalityLeafName,
  prefectureInsideLabel,
  type CityDatabookMetric,
  type CityDatabookSnapshot,
} from "@stats47/ranking";

import { selectCityHighlights } from "../highlights";

/**
 * 市区町村ページの「よくある質問」(MUNI-CITY-PAGE-SNIPPET-01・2026-12-09)。
 *
 * 「◯◯市 人口」の検索語は 7〜10 位に表示されているのに CTR 0.17% (GSC 2026-11-08〜12-05)。title の人口化
 * (MUNI-PAGE-SEO-01) は effect/none だったので、本文で問いに文で答える。文は LLM で書かず、データブックの
 * 値・年・県内順位・全国順位だけから組む (配信値と食い違わない)。値の欠け・0・同じ順位を分け合う値の文は作らない。
 */
export interface CityFaqItem {
  question: string;
  answer: string;
}

/** 高齢化率の指標。値が大きいほど 1 位 (高崎市 28.2% が全国 1,740 中 1,358 位で確かめた)。 */
export const CITY_FAQ_ELDERLY_KEY = "elderly-population-ratio";
/** 「県内で上位の指標」の件数 */
const HIGHLIGHT_COUNT = 3;
/** これより小さい増減率は「増えた・減った」と書かない (小数 1 桁で 0.0% になる) */
const MIN_CHANGE_PERCENT = 0.05;

function isStated(metric: CityDatabookMetric | undefined): metric is CityDatabookMetric {
  return (
    metric !== undefined &&
    Number.isFinite(metric.value) &&
    metric.value !== 0 &&
    metric.prefectureRank >= 1 &&
    (metric.prefectureTies ?? 1) === 1
  );
}

function count(n: number): string {
  return n.toLocaleString("ja-JP");
}

function rateText(metric: CityDatabookMetric): string {
  return `${metric.value.toLocaleString("ja-JP", { maximumFractionDigits: 1 })}${formatUnitForDisplay(metric.unit)}`;
}

function populationAnswer(snapshot: CityDatabookSnapshot, population: CityDatabookMetric): string {
  const sentences = [`${population.yearName}の人口は${formatReadableMagnitude(population.value, population.unit)}です。`];
  const previous = snapshot.previousPopulation;
  if (previous && previous.value > 0) {
    const change = ((population.value - previous.value) / previous.value) * 100;
    if (Math.abs(change) >= MIN_CHANGE_PERCENT) {
      sentences.push(
        `${previous.yearName}の${formatReadableMagnitude(previous.value, population.unit)}から${Math.abs(change).toFixed(1)}%${change > 0 ? "増えました" : "減りました"}。`,
      );
    }
  }
  return sentences.join("");
}

export function buildCityFaq(snapshot: CityDatabookSnapshot, prefectureName: string): CityFaqItem[] {
  const leaf = municipalityLeafName(snapshot.areaName);
  const inside = prefectureInsideLabel(prefectureName);
  const items: CityFaqItem[] = [];

  const population = snapshot.metrics[snapshot.headlineKeys[0] ?? ""];
  if (population && Number.isFinite(population.value) && population.value > 0) {
    items.push({ question: `${leaf}の人口は何人ですか？`, answer: populationAnswer(snapshot, population) });
  }
  if (isStated(population)) {
    items.push({
      question: `${leaf}の人口は${prefectureName}で何番目に多いですか？`,
      answer: `${population.yearName}の人口は、${inside}${count(population.prefectureCount)}市区町村の中で${population.prefectureRank}位、全国${count(population.nationalCount)}市区町村の中で${count(population.nationalRank)}位です。`,
    });
  }

  const elderly = snapshot.metrics[CITY_FAQ_ELDERLY_KEY];
  if (isStated(elderly)) {
    items.push({
      question: `${leaf}の高齢化率は何%ですか？`,
      answer: `${elderly.yearName}の65歳以上人口割合は${rateText(elderly)}で、高い方から${inside}${count(elderly.prefectureCount)}市区町村の中で${elderly.prefectureRank}位、全国${count(elderly.nationalCount)}市区町村の中で${count(elderly.nationalRank)}位です。`,
    });
  }

  const highlights = selectCityHighlights(Object.values(snapshot.metrics), { limit: HIGHLIGHT_COUNT });
  if (highlights.length > 0) {
    const listed = highlights.map((metric) => `${metric.label}が${metric.prefectureRank}位 (${metric.yearName})`).join("、");
    items.push({
      question: `${leaf}が${inside}で上位に入る指標は？`,
      answer: `人口あたりや割合の指標では、${inside}で${listed}です。`,
    });
  }
  return items;
}

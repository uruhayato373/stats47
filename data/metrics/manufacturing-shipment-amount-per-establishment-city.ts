import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/**
 * 市区町村の「1事業所当たり製造品出荷額等」(MUNI-SIZE-RANKING-01)。
 * 社会・人口統計体系 (SSDS) の市区町村表には 1事業所当たりの系列 (#C04404) が無いので、同じ年の
 * 製造品出荷額等 (C3401) を製造業事業所数 (C3403) で割って作る。年は 2021〜2023 の 3 年で、
 * 出荷額と事業所数を必ず同じ年どうしで割る (年をずらして割らない。生成器は両方に行がある年だけを作る)。
 * 都道府県版は SSDS 公表の #C04404 を使う別指標 (manufacturing-shipment-amount-per-establishment)。
 */
export const manufacturingShipmentAmountPerEstablishmentCity: MetricConfig = {
  "key": "manufacturing-shipment-amount-per-establishment-city",
  "title": "製造品出荷額等",
  "subtitle": "1事業所当たり",
  "denominator": { "kind": "other", "per": 1, "counter": "事業所" },
  "description": "市区町村ごとに、製造品出荷額等を同じ年の製造業事業所数で割った、1事業所当たりの出荷額等。",
  "note": "事業所規模の違いを含む平均で、製造業の利益や付加価値額を示す指標ではない。出荷額と事業所数は同じ年どうしで割っている。出荷額が公表されていない（秘匿）市区町村と、事業所数が0の市区町村は値なしで、順位の対象外。経済センサス‐活動調査と経済構造実態調査では対象等が異なるため、年どうしの比較には注意が必要。算出：stats47。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {
      "source": {
        "name": "総務省統計局「社会・人口統計体系」市区町村データ",
        "url": "https://www.stat.go.jp/data/ssds/index.htm",
      },
      "dependencies": [
        "manufacturing-shipment-amount (C3401)",
        "manufacturing-establishments (C3403)",
      ],
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": {
    "from": 2021,
    "to": 2023,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "numeratorKey": "manufacturing-shipment-amount",
    "denominatorKey": "manufacturing-establishments",
    "scaleFactor": 1,
    "description": "製造品出荷額等 (百万円) を、同じ年の製造業事業所数で割る。年が合わない行は作らない。",
  },
  "groupKey": "manufacturing-shipment-amount",
  "isActive": false,
};

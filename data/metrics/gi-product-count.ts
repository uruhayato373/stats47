import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const giProductCount: MetricConfig = {
  "key": "gi-product-count",
  "title": "GI登録産品の数",
  "subtitle": "地理的表示保護制度の農林水産物・食品",
  "description": "地理的表示（GI）保護制度に登録されている農林水産物や食品などの数。産地と結びついた特徴のある産品の名前を、国が知的財産として守る制度。",
  "note": "2026年12月24日現在。農林水産省の一覧で都道府県ごとに載っている産品を数えた。全国の174産品のうち「日本国」に載る日本茶はどの都道府県にも数えないため、都道府県の値の合計は173。産地が複数の県に広がる産品も、一覧に載っている1つの県にだけ数える。登録が消えたものと海外の産品は含まない。酒類は国税庁の別の制度で、ここには入らない。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「地理的表示（GI）保護制度 登録産品一覧」",
        "url": "https://www.maff.go.jp/j/shokusan/gi_act/register/index.html",
        "license": "公共データ利用規約（第1.0版）準拠（農林水産省の利用規約 https://www.maff.go.jp/j/use/link.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.maff.go.jp/j/shokusan/gi_act/register/index.html",
        "url": "https://www.maff.go.jp/j/shokusan/gi_act/register/index.html",
        "table": "登録産品一覧（都道府県別）",
        "valueColumn": "登録番号",
        "dataYear": "2026年12月24日現在",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した一覧ページの「都道府県別」の節で、県の見出しの下にある登録番号を数える（parse-prefecture-traits.mjs の parseGiProducts）。stats47による加工。",
        "verification": "同じ登録番号が2つの県に出ないこと、日本国の1件を合わせた数が公表の174産品と一致することを確認。原本のSHA-256先頭16桁はd6fc7b3a6357244e。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric gi-product-count --write-local --out /tmp/gi-product-count.json"
      }
    },
    "displayName": "農林水産省「地理的表示（GI）保護制度 登録産品一覧」",
    "url": "https://www.maff.go.jp/j/shokusan/gi_act/register/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "years": {
    "from": 2026,
    "to": 2026
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "農林水産省の登録の記録を数えた値で、統計調査を原典としないため",
  "isActive": false
};

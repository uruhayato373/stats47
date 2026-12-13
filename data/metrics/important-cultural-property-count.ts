import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const importantCulturalPropertyCount: MetricConfig = {
  "key": "important-cultural-property-count",
  "title": "重要文化財の件数",
  "subtitle": "国宝を含む・美術工芸品と建造物",
  "description": "文化財保護法に基づき国が指定した重要文化財（国宝を含む。美術工芸品と建造物）の件数を、所在する都道府県別に数えた値。建造物は件数で数え、棟数は含めない。",
  "note": "2026年12月1日現在。表の注①のとおり国宝を含む。所有者不明などの「補遺」16件は県に割り当てず、47都道府県の合計13,550件は全国の公表合計13,564件より14件少ない（13,550＋補遺16−二重計上2＝13,564）。複数県にまたがる建造物（琵琶湖疏水施設・旧筑後川橋梁）は両県に計上する。美術工芸品の県別件数は平成29年9月現在で把握している件数が基準。",
  "unit": "件",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文化庁「国宝・重要文化財等都道府県別指定件数一覧」",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "license": "公共データ利用規約（第1.0版）準拠（文部科学省ウェブサイト利用規約 https://www.mext.go.jp/b_menu/1351168.htm）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "openData": { "datasetId": "bunka-cultural-property-counts-by-prefecture", "version": "2026-12-01", "table": "１．国宝・重要文化財" },
        "publicationIndexUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/excel/94472101_01.xlsx",
        "table": "１．国宝・重要文化財",
        "valueColumn": "重要文化財の計（美術工芸品の計＋建造物の件数。Y列。国宝を含む）",
        "dataYear": "2026年12月1日現在",
        "accessedAt": "2026-12-12",
        "extraction": "非公開R2の原本manifestと原本をSHA-256照合して復元し（台帳 open-data.fetch-recipes の取得定義）、xlsxの県の行（A列の県名47行）を読んで重要文化財の計（美術工芸品の計＋建造物の件数。Y列。国宝を含む）を取り出す（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseBunkaCounts）。stats47による加工。",
        "verification": "47県の行ごとに重要文化財の計（Y列）が部品（美術工芸品7種＋建造物の件数）の和と一致。47県の和13,550＋補遺16−全国の公表合計13,564＝2は注④⑥の二重計上2件（琵琶湖疏水・旧筑後川橋梁）と一致。原本のSHA-256先頭16桁はd9b38313f124461f（94472101_01.xlsx）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric important-cultural-property-count --write-local --out /tmp/important-cultural-property-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "文化庁「国宝・重要文化財等都道府県別指定件数一覧」",
    "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html"
  },
  "entities": ["prefecture"],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "years": { "from": 2026, "to": 2026 },
  "yearFormat": "calendar",
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      { "denominator": { "kind": "population", "per": 100000 }, "unit": "件/10万人", "decimalPlaces": 2 },
      { "denominator": { "kind": "area", "per": 100 }, "unit": "件/100km²", "decimalPlaces": 2 }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "文化庁の文化財指定・登録の行政台帳を都道府県別に集計した値で、統計調査を原典としないため",
  "isActive": true
};

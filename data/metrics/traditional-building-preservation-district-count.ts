import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const traditionalBuildingPreservationDistrictCount: MetricConfig = {
  "key": "traditional-building-preservation-district-count",
  "title": "重要伝統的建造物群保存地区の数",
  "description": "国が選定した重要伝統的建造物群保存地区の数を、所在する都道府県別に数えた値。「地区」の数であり、地区が属する市町村の数ではない。",
  "note": "2026年12月1日現在。1つの地区を1か所と数える（市町村数ではない。全国で107市町村・130地区）。",
  "unit": "か所",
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
        "openData": { "datasetId": "bunka-cultural-property-counts-by-prefecture", "version": "2026-12-01", "table": "２．重伝建・重文景観" },
        "publicationIndexUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/excel/94472101_02.xlsx",
        "table": "２．重伝建・重文景観",
        "valueColumn": "重要伝統的建造物群保存地区 地区（E列）",
        "dataYear": "2026年12月1日現在",
        "accessedAt": "2026-12-12",
        "extraction": "非公開R2の原本manifestと原本をSHA-256照合して復元し（台帳 open-data.fetch-recipes の取得定義）、xlsxの県の行（A列の県名47行）を読んで重要伝統的建造物群保存地区 地区（E列）を取り出す（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseBunkaCounts）。stats47による加工。",
        "verification": "47県の和130＝全国の公表合計130（市町村は107）。原本のSHA-256先頭16桁は59d4681c39d8e2dc（94472101_02.xlsx）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric traditional-building-preservation-district-count --write-local --out /tmp/traditional-building-preservation-district-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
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
      { "denominator": { "kind": "population", "per": 100000 }, "unit": "か所/10万人", "decimalPlaces": 2 },
      { "denominator": { "kind": "area", "per": 100 }, "unit": "か所/100km²", "decimalPlaces": 2 }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "文化庁の文化財指定・登録の行政台帳を都道府県別に集計した値で、統計調査を原典としないため",
  "isActive": true
};

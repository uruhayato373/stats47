import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const importantIntangibleFolkCulturalPropertyCount: MetricConfig = {
  "key": "important-intangible-folk-cultural-property-count",
  "title": "重要無形民俗文化財の件数",
  "subtitle": "国指定の祭り・行事・民俗芸能など",
  "description": "国が重要無形民俗文化財に指定した祭り・年中行事・民俗芸能・民俗技術の件数を、所在する都道府県別に数えた値。",
  "note": "2026年12月1日現在。2つの府県にまたがる3件（室根神社のマツリバ行事、豊前神楽、因幡・但馬の麒麟獅子舞）は、どの府県にも割り当てていないため、47都道府県の合計は339件で、全国の342件より少ない。都道府県や市町村が指定したもの、記録作成等の措置を講ずべきものは含まない。祭りや行事の総数ではない。",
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
        "openData": {
          "datasetId": "bunka-cultural-property-counts-by-prefecture",
          "version": "2026-12-01",
          "table": "３．重要無形文化財・民俗文化財等"
        },
        "publicationIndexUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/excel/94472101_03.xlsx",
        "table": "３．重要無形文化財・民俗文化財等",
        "valueColumn": "重要無形民俗文化財（U列）",
        "dataYear": "2026年12月1日現在",
        "accessedAt": "2026-12-29",
        "extraction": "非公開R2の原本をSHA-256照合して復元し、xlsxの県の行47行から重要無形民俗文化財（U列）を取り出す（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseBunkaCounts）。stats47による加工。",
        "verification": "47県の和339＋２府県3＝表の合計342と一致。原本のSHA-256先頭16桁は08ee214d701881cb（94472101_03.xlsx）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric important-intangible-folk-cultural-property-count --write-local --out /tmp/important-intangible-folk-cultural-property-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "文化庁「国宝・重要文化財等都道府県別指定件数一覧」",
    "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "件/10万人",
        "decimalPlaces": 2
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "件/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "文化庁の文化財指定の行政台帳を都道府県別に集計した値で、統計調査を原典としないため",
  "isActive": false
};

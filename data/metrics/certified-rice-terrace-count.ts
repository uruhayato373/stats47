import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const certifiedRiceTerraceCount: MetricConfig = {
  "key": "certified-rice-terrace-count",
  "title": "認定棚田の数",
  "subtitle": "つなぐ棚田遺産",
  "description": "農林水産省が「つなぐ棚田遺産（ポスト棚田百選）」に認定した棚田の数。",
  "note": "2022年に認定された271か所。棚田の総数や棚田の面積ではなく、国が認定した場所の数。1999年の「日本の棚田百選」とは別の選定。",
  "unit": "か所",
  "category": "agriculture",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「つなぐ棚田遺産 認定棚田一覧」",
        "url": "https://www.maff.go.jp/j/nousin/tanada/attach/pdf/nintei-1.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（農林水産省の利用規約 https://www.maff.go.jp/j/use/link.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.maff.go.jp/j/nousin/tanada/nintei.html",
        "url": "https://www.maff.go.jp/j/nousin/tanada/attach/pdf/nintei-1.pdf",
        "pdfUrl": "https://www.maff.go.jp/j/nousin/tanada/attach/pdf/nintei-1.pdf",
        "pdfPage": 1,
        "table": "認定棚田一覧（計271）",
        "valueColumn": "所在地",
        "dataYear": "2022年の認定",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本の4ページをpdftotext -layoutで読み、番号のある棚田の所在地から都道府県を数える（parse-prefecture-traits.mjs の parseTanada）。stats47による加工。",
        "verification": "1〜271の番号がすべて1回ずつあることを確認。原本のSHA-256先頭16桁は6a782219c503326a。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric certified-rice-terrace-count --write-local --out /tmp/certified-rice-terrace-count.json"
      }
    },
    "displayName": "農林水産省「つなぐ棚田遺産 認定棚田一覧」",
    "url": "https://www.maff.go.jp/j/nousin/tanada/nintei.html"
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
    "from": 2022,
    "to": 2022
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
          "kind": "area",
          "per": 100
        },
        "unit": "か所/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "農林水産省が認定した棚田の一覧を数えた値で、統計調査を原典としないため",
  "isActive": false
};

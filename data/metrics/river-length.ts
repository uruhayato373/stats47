import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riverLength: MetricConfig = {
  "key": "river-length",
  "title": "川の長さの合計",
  "subtitle": "一級・二級・準用河川の延長",
  "description": "都道府県にある一級河川、二級河川、準用河川の延長の合計。河川法で管理する区間の長さを足した値。",
  "note": "2025年4月30日現在。河川法の指定を受けていない小さな川（普通河川）は含まない。準用河川は市町村が指定するため、県ごとの長さには指定の仕方の違いも表れる。1本の川の長さのランキングではない。",
  "unit": "km",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「河川データブック2026」都道府県別河川延長",
        "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen_db/pdf/2026/4-1-3.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（国土交通省の利用規約 https://www.mlit.go.jp/link.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.mlit.go.jp/river/toukei_chousa/kasen_db/index.html",
        "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen_db/pdf/2026/4-1-3.pdf",
        "pdfUrl": "https://www.mlit.go.jp/river/toukei_chousa/kasen_db/pdf/2026/4-1-3.pdf",
        "pdfPage": 1,
        "table": "4-1-3 都道府県別河川延長",
        "valueColumn": "合計",
        "dataYear": "令和7年4月30日現在（2025年）",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本をpdftotext -layoutで読み、県ごとの6つの延長の最後（合計）を取り出す（parse-prefecture-traits.mjs の parseRiverLengths）。stats47による加工。",
        "verification": "47都道府県の和が、表の合計144,099.6kmと丸めの範囲で一致する。原本のSHA-256先頭16桁は0c2b509cbd896814。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric river-length --write-local --out /tmp/river-length.json"
      }
    },
    "displayName": "国土交通省「河川データブック2026」都道府県別河川延長",
    "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen_db/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "years": {
    "from": 2025,
    "to": 2025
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
        "unit": "km/100km²",
        "decimalPlaces": 1
      }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "国土交通省が河川の管理の記録から集計した値で、統計調査を原典としないため",
  "isActive": false
};

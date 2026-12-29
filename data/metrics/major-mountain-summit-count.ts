import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const majorMountainSummitCount: MetricConfig = {
  "key": "major-mountain-summit-count",
  "title": "主な山の山頂の数",
  "subtitle": "国土地理院の一覧による",
  "description": "国土地理院「日本の主な山岳標高」に載っている1,059の山頂を、所在する都道府県ごとに数えた値。",
  "note": "2026年3月31日版。県境にある山頂は、一覧に書かれた都道府県のすべてに数えるため、都道府県の値を足すと1,059より多くなる。一覧は国土地理院が選んだ「主な山」1003山が対象で、国内のすべての山の数ではない。大雪山や八甲田山のように複数の峰が載る山は、峰ごとに数える。一覧に北方領土の山頂は載っていない。",
  "unit": "か所",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土地理院「日本の主な山岳標高」",
        "url": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/1003zan20260331.csv",
        "license": "公共データ利用規約（第1.0版）準拠（国土地理院コンテンツ利用規約 https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/mountain.html",
        "url": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/1003zan20260331.csv",
        "table": "日本の主な山岳標高一覧（1003山）CSV形式",
        "valueColumn": "都道府県",
        "dataYear": "2026年3月31日版",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定したCSV（Shift_JIS）の1行を1つの山頂とし、都道府県の列に空白区切りで並ぶ県のすべてに数える（parse-prefecture-traits.mjs の parseMountainSummits）。stats47による加工。",
        "verification": "連番1〜1,059が欠けずに並び、47都道府県のすべてに1つ以上ある。原本のSHA-256先頭16桁は461f7c5fddc3d4a9。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric major-mountain-summit-count --write-local --out /tmp/major-mountain-summit-count.json"
      }
    },
    "displayName": "国土地理院「日本の主な山岳標高」",
    "url": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/mountain.html"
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
  "surveyScopeReason": "国土地理院の測量の成果をまとめた山の一覧を数えた値で、統計調査を原典としないため",
  "isActive": false
};

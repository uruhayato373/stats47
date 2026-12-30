import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highestPointElevation: MetricConfig = {
  "key": "highest-point-elevation",
  "title": "最高地点の標高",
  "subtitle": "都道府県で最も高い場所",
  "description": "各都道府県の中で最も標高が高い地点の標高。",
  "note": "令和7年4月1日現在。山頂とは限らず、県境が山腹を通る場合などは、その県の側で最も高い地点の標高になる（秋田県は鳥海山の東側の山腹、福井県・大阪府・福岡県は山頂の近くの頂）。県境の山は両方の県の最高地点になることがある（富士山は山梨県と静岡県、奥穂高岳は長野県と岐阜県など）。",
  "unit": "m",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土地理院「都道府県の最高地点」",
        "url": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/todofuken.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（国土地理院コンテンツ利用規約 https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/mountain.html",
        "url": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/todofuken.pdf",
        "pdfUrl": "https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/todofuken.pdf",
        "pdfPage": 1,
        "table": "都道府県の最高地点",
        "valueColumn": "標高(m)",
        "dataYear": "令和7年4月1日（2025年）",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本をpdftotext -layoutで読み、都道府県の行の標高を取り出す（parse-prefecture-traits.mjs の parseHighestPoints）。stats47による加工。",
        "verification": "47都道府県の行が1つずつある。原本のSHA-256先頭16桁はefadd5c0acc144d8。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric highest-point-elevation --write-local --out /tmp/highest-point-elevation.json"
      }
    },
    "displayName": "国土地理院「都道府県の最高地点」",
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
    "from": 2025,
    "to": 2025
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
  "surveyScopeReason": "国土地理院の測量の成果で、統計調査を原典としないため",
  "isActive": false
};

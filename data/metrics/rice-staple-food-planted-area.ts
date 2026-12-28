import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceStapleFoodPlantedArea: MetricConfig = {
  "key": "rice-staple-food-planted-area",
  "title": "主食用米の作付面積",
  "subtitle": "水稲",
  "unit": "ha",
  "category": "agriculture",
  "description": "水稲のうち、主食用の米を作付けした面積。",
  "note": "水稲の作付面積から、備蓄米・加工用米・飼料用米などを除いた主食用の面積（年産）。公表値は丸められていて、47県の合計は全国の値と一致しないことがある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「作物統計調査」収穫量累年統計 水稲",
        "url": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/sakkyou_kome/",
        "license": "公共データ利用規約（第1.0版）(https://www.maff.go.jp/j/use/link.html)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の水稲の累年表の「主食用作付面積」。",
      "provenance": {
        "publicationIndexUrl": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/sakkyou_kome/",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040433904&fileKind=0",
        "table": "水稲の収穫量累年統計（全国と47都道府県の48ファイル。例は北海道）",
        "valueColumn": "主食用作付面積（ha）",
        "dataYear": "2008〜2025年産",
        "accessedAt": "2026-12-24",
        "extraction": "水稲の作付面積の指標と同じ48ファイルをSHA-256で固定し、見出しを確かめて主食用作付面積の列を取り出す（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "2008〜2025年産の各年で、47県の合計と全国の値の差が公表の丸めの範囲内（最大699ha）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric rice-staple-food-planted-area --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric rice-staple-food-planted-area --src-dir /tmp/stats47-source-files --write-local --out /tmp/rice-staple-food-planted-area.json"
      }
    },
    "displayName": "農林水産省「作物統計調査」収穫量累年統計 水稲",
    "url": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/sakkyou_kome/"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "crop-statistics",
  "isActive": true,
};

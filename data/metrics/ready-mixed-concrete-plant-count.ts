import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const readyMixedConcretePlantCount: MetricConfig = {
  "key": "ready-mixed-concrete-plant-count",
  "title": "生コンクリートの製造設備の数",
  "unit": "基",
  "category": "miningindustry",
  "description": "県内の生コンクリートの工場にある製造設備（プラント）の数。",
  "note": "生コンクリートの事業所への調査による12月末の値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「生コンクリート流通統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550610",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "生コンクリートの製造設備の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550610",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031823738",
        "table": "平成30年 生コンクリート統計年報_調査結果",
        "valueColumn": "プラント/合計",
        "dataYear": "2017〜2018年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550610 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric ready-mixed-concrete-plant-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric ready-mixed-concrete-plant-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/ready-mixed-concrete-plant-count.json"
      }
    },
    "displayName": "経済産業省「生コンクリート流通統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550610"
  },
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "年ごとの県別の表は、e-Stat では2018年の年報が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "ready-mixed-concrete-statistics",
  "isActive": false
};

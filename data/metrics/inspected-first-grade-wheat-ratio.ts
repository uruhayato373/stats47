import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inspectedFirstGradeWheatRatio: MetricConfig = {
  "key": "inspected-first-grade-wheat-ratio",
  "title": "小麦の1等比率",
  "unit": "%",
  "category": "agriculture",
  "description": "検査を受けた小麦のうち、品質の良い「1等」になった割合。",
  "note": "国の基準で品質を調べる検査の結果。2006年からは、検査の無い県も0と書かれていて見分けられないため載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「食糧統計年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "小麦の1等比率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007149861",
        "table": "検査・出荷編_4-1-b_麦類検査実績_小麦_都道府県別（平成17年産等級別）",
        "valueColumn": "等級比率(%)/1等",
        "dataYear": "2003〜2005年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500310 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inspected-first-grade-wheat-ratio --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inspected-first-grade-wheat-ratio --src-dir /tmp/stats47-estat-files --write-local --out /tmp/inspected-first-grade-wheat-ratio.json"
      }
    },
    "displayName": "農林水産省「食糧統計年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310"
  },
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "食糧統計年報の県別の表は2008年度の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2005
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "food-supply-statistics-yearbook",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inspectedFirstGradeRiceRatio: MetricConfig = {
  "key": "inspected-first-grade-rice-ratio",
  "title": "米の1等米比率",
  "unit": "%",
  "category": "agriculture",
  "description": "検査を受けた玄米のうち、粒のそろい方などが良く「1等」とされた割合。",
  "note": "国の基準で品質を調べる検査を受けた量で、検査を受けない米は含まない。県の行がずれて書かれている2004年と2005年は載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「食糧統計年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "米の1等米比率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007722665",
        "table": "検査・出荷編_1_玄米検査実績_都道府県別_等級別（平成20年産）_等級別比率",
        "valueColumn": "等級別比率/1等",
        "dataYear": "2003〜2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500310 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inspected-first-grade-rice-ratio --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inspected-first-grade-rice-ratio --src-dir /tmp/stats47-estat-files --write-local --out /tmp/inspected-first-grade-rice-ratio.json"
      }
    },
    "displayName": "農林水産省「食糧統計年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "食糧統計年報の県別の表は2008年度の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2003, 2006, 2007, 2008]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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

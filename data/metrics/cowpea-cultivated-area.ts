import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cowpeaCultivatedArea: MetricConfig = {
  "key": "cowpea-cultivated-area",
  "title": "ささげの作付面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "赤飯などに使う乾いた豆のささげを植えた畑の面積。",
  "note": "県からの報告で集計した値。元の表が空欄の県は値なしになる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産農作物の生産実績調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ささげの作付面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007519132",
        "table": "特産農作物の生産実績_1-2-5-1_豆類の作付面積及び生産量_ささげ_都道府県別生産状況",
        "valueColumn": "作付面積/(ha)",
        "dataYear": "2002〜2007年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500505 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric cowpea-cultivated-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric cowpea-cultivated-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/cowpea-cultivated-area.json"
      }
    },
    "displayName": "農林水産省「特産農作物の生産実績調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505"
  },
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "特産農作物の生産実績の県別の表は2007年産の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2002, 2003, 2005, 2006, 2007]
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
  "surveyId": "specialty-crop-production-survey",
  "isActive": false
};

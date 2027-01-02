import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceFarmPersonMonthlyRiceConsumption: MetricConfig = {
  "key": "rice-farm-person-monthly-rice-consumption",
  "title": "米農家の人が1か月に食べる米の量",
  "unit": "g",
  "category": "agriculture",
  "description": "米を作る農家の人が、1人1か月に食べた米の玄米での重さ。",
  "note": "標本になった米農家の記録から推計した値。年は前の年の11月から10月までで、沖縄県は値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「米穀の流通・消費等動態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500306",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "米農家の人が1か月に食べる米の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500306",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002563013",
        "table": "平成19米穀年度都道府県別統計表_うるち米・もち米合計_一人当り消費量",
        "valueColumn": "項目名:一人当り消費/<=====当年産=====>/1人当り/飯用/(グラム)",
        "dataYear": "2004〜2007年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500306 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-farm-person-monthly-rice-consumption --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-farm-person-monthly-rice-consumption --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rice-farm-person-monthly-rice-consumption.json"
      }
    },
    "displayName": "農林水産省「米穀の流通・消費等動態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500306"
  },
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "米穀年度の年計の県別の表は2008年の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2007
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "rice-distribution-consumption-survey",
  "isActive": false
};

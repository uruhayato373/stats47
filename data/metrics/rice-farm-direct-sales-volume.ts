import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceFarmDirectSalesVolume: MetricConfig = {
  "key": "rice-farm-direct-sales-volume",
  "title": "農家が農協を通さずに売った米の量",
  "unit": "t",
  "category": "agriculture",
  "description": "米を作る農家が、消費者や店などへ農協を通さずに売った米の玄米での重さ。",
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
      "description": "農家が農協を通さずに売った米の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500306",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002563097",
        "table": "平成20米穀年度都道府県別統計表_うるち米・もち米合計_販売量",
        "valueColumn": "当年度/有償販売",
        "dataYear": "2005〜2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500306 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-farm-direct-sales-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-farm-direct-sales-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rice-farm-direct-sales-volume.json"
      }
    },
    "displayName": "農林水産省「米穀の流通・消費等動態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500306"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "米穀年度の年計の県別の表は2008年の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2008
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
  "surveyId": "rice-distribution-consumption-survey",
  "isActive": false
};

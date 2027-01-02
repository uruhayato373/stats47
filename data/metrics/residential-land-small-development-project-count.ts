import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentialLandSmallDevelopmentProjectCount: MetricConfig = {
  "key": "residential-land-small-development-project-count",
  "title": "小規模な住宅用地の造成工事の件数",
  "unit": "件",
  "category": "construction",
  "description": "その年度に造成が終わった住宅用地のうち、小規模な開発の工事の件数。",
  "note": "住宅を建てるための土地を造成する工事のうち、その年度に完成したもの。面積が少ない県では、大きな工事の有無で年ごとに大きく変わる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「住宅用地完成面積調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600170",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "小規模な住宅用地の造成工事の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600170",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000008955824",
        "table": "発注者別、住宅用地種類別、施工都道府県別",
        "valueColumn": "総数/(2)小規模開発/の住宅用地/工事件数",
        "dataYear": "2006〜2009年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600170 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric residential-land-small-development-project-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric residential-land-small-development-project-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/residential-land-small-development-project-count.json"
      }
    },
    "displayName": "国土交通省「住宅用地完成面積調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600170"
  },
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "この調査の県別の表は2009年度を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2009
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "residential-land-completion-survey",
  "isActive": false
};

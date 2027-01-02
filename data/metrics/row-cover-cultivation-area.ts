import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rowCoverCultivationArea: MetricConfig = {
  "key": "row-cover-cultivation-area",
  "title": "べたがけ栽培の面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "寒さや虫を防ぐため、作物に薄い布やネットを直接かけて育てる畑の面積。同じ畑で年に2回使うと2回数える。",
  "note": "前の年の7月から1年間に栽培に使った施設を、県からの報告で集計した値。1つの県だけ値が前後の回から大きく外れた年は載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「園芸用施設及び農業用廃プラスチックに関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500502",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "べたがけ栽培の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500502",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000009719387",
        "table": "都道府県別統計表_9_べたがけ資材利用状況(栽培用)－(平成20年７月から平成21年６月までの間の栽培に使用したもの)_べたがけ栽培延ほ場面積",
        "valueColumn": "(ア)施設・露地別/4計(1+2+3)/生食用/計/ばれいしょ",
        "dataYear": "2001〜2009年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500502 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric row-cover-cultivation-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric row-cover-cultivation-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/row-cover-cultivation-area.json"
      }
    },
    "displayName": "農林水産省「園芸用施設及び農業用廃プラスチックに関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500502"
  },
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "園芸用施設の設置等の状況の県別の表は2009年の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2001, 2005, 2007, 2009]
  },
  "yearFormat": "calendar",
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
  "surveyId": "horticultural-facility-survey",
  "isActive": false
};

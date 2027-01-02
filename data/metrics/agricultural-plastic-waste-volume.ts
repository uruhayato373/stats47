import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalPlasticWasteVolume: MetricConfig = {
  "key": "agricultural-plastic-waste-volume",
  "title": "農業で出た使用済みプラスチックの量",
  "unit": "t",
  "category": "agriculture",
  "description": "ハウスの覆いやマルチなど、農業で使い終わって出たプラスチックの重さ。",
  "note": "園芸のほか、稲作や畑作で使ったものも含む。2007年からは4月から翌年3月まで、2005年までは7月から翌年6月までの量。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「園芸用施設及び農業用廃プラスチックに関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500502",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "農業で出た使用済みプラスチックの量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500502",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000009719391",
        "table": "都道府県別統計表_11_農業用廃プラスチック年間排出量－(平成20年４月～平成21年３月までの１年間の実績)_農業用廃プラスチック年間排出量",
        "valueColumn": "(ウ)合計((ア)+(イ))/園芸用/8計(4+5+6+7)/8計",
        "dataYear": "1999〜2009年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500502 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric agricultural-plastic-waste-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric agricultural-plastic-waste-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/agricultural-plastic-waste-volume.json"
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
    "years": [1999, 2001, 2003, 2005, 2007, 2009]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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

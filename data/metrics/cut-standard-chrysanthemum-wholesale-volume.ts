import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cutStandardChrysanthemumWholesaleVolume: MetricConfig = {
  "key": "cut-standard-chrysanthemum-wholesale-volume",
  "title": "卸売市場で売られた切り花の輪ぎくの数",
  "unit": "千本",
  "category": "agriculture",
  "description": "県内の花の卸売市場で1年間に取引された切り花の輪ぎくの数。1本の茎に1輪だけ咲かせる菊。",
  "note": "調査した花の卸売市場がある県の値で、花を育てた県の値ではない。滋賀県は2002年から公表されていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「花き卸売市場調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500229",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "卸売市場で売られた切り花の輪ぎくの数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500229",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000006895587",
        "table": "花き流通統計調査報告_2-1_都道府県別卸売数量・価額・価格累年統計_切り花類_群馬(平成13年～平成20年)",
        "valueColumn": "輪ぎく/卸売数量/1000本",
        "dataYear": "2001〜2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500229.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric cut-standard-chrysanthemum-wholesale-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric cut-standard-chrysanthemum-wholesale-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/cut-standard-chrysanthemum-wholesale-volume.json"
      }
    },
    "displayName": "農林水産省「花き卸売市場調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500229"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "花き卸売市場調査の県別の累年の表は2008年が最後の年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2008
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
  "surveyId": "flower-wholesale-market-survey",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const birthCohortToddlerSlidesPlayground: MetricConfig = {
  "key": "birth-cohort-toddler-slides-playground",
  "title": "1歳半の子の遊びがすべり台など外の遊具の割合",
  "unit": "％",
  "category": "socialsecurity",
  "description": "1歳6か月の子どものうち、よくする遊びにすべり台などの戸外の遊具を挙げた割合。",
  "note": "2001年1月と7月に生まれた子どもを毎年追いかける調査で、この回の子どもは1歳6か月。回答は1県あたり数百人から数千人。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "1歳半の子の遊びがすべり台など外の遊具の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002516356",
        "table": "101_子ども数・総数に対する割合，性，都道府県，遊びの種類(複数回答)別",
        "valueColumn": "第2回21世紀出生児縦断調査/すべり台など/戸外の遊具",
        "dataYear": "2002年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450043 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-toddler-slides-playground --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-toddler-slides-playground --src-dir /tmp/stats47-estat-files --write-local --out /tmp/birth-cohort-toddler-slides-playground.json"
      }
    },
    "displayName": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043"
  },
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "同じ質問の県別の表があるのはこの回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2002
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "newborn-longitudinal-survey-2001",
  "isActive": false
};

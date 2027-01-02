import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const birthCohortOutdoorAir: MetricConfig = {
  "key": "birth-cohort-outdoor-air",
  "title": "赤ちゃんに外気浴をさせるよう心がける人の割合",
  "unit": "％",
  "category": "socialsecurity",
  "description": "赤ちゃんを育てる保護者のうち、意識して外の空気に触れさせていると答えた割合。",
  "note": "2001年1月と7月に生まれた子どもを毎年追いかける調査で、この回の子どもは生後6か月。回答は1県あたり数百人から数千人。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "赤ちゃんに外気浴をさせるよう心がける人の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002517322",
        "table": "65_子ども数・総数に対する割合，都道府県，子育てで意識して行っていること(複数回答)別",
        "valueColumn": "第1回21世紀出生児縦断調査/子ども数・総数に対する割合,都道府県,子育てで意識して行っていること(複数回答)別/意識して行っていることがある(複数回答)/外気浴を/させる/る/さない",
        "dataYear": "2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450043 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-outdoor-air --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-outdoor-air --src-dir /tmp/stats47-estat-files --write-local --out /tmp/birth-cohort-outdoor-air.json"
      }
    },
    "displayName": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043"
  },
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "同じ質問の県別の表があるのはこの回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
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
  "surveyId": "newborn-longitudinal-survey-2001",
  "isActive": false
};

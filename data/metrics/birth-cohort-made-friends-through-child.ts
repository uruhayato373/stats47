import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const birthCohortMadeFriendsThroughChild: MetricConfig = {
  "key": "birth-cohort-made-friends-through-child",
  "title": "子どもを通して友人が増えた人の割合",
  "unit": "％",
  "category": "socialsecurity",
  "description": "子どもがいてよかったこととして、子どもを通して自分の友人が増えたと答えた保護者の割合。",
  "note": "2001年1月と7月に生まれた子どもを毎年追いかける調査で、同じ子どもたちの年齢が2005年は4歳6か月、2006年は5歳6か月、2008年は7歳、2009年は8歳と上がるため、年どうしの増減は時代の変化ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "子どもを通して友人が増えた人の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000008537801",
        "table": "181_子ども数・総数に対する割合，都道府県、子どもがいてよかったと思うこと（複数回答）別",
        "valueColumn": "第8回21世紀出生児縦断調査/子どもがいてよかったと思うこと(複数回答)/子どもを通して自分の友人が増えた",
        "dataYear": "2005〜2009年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450043 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-made-friends-through-child --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-made-friends-through-child --src-dir /tmp/stats47-estat-files --write-local --out /tmp/birth-cohort-made-friends-through-child.json"
      }
    },
    "displayName": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043"
  },
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat の表計算ファイルに県別の値があるのは2009年の回まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2005, 2006, 2008, 2009]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const birthCohortToddlerEarInfection: MetricConfig = {
  "key": "birth-cohort-toddler-ear-infection",
  "title": "1歳半までの1年間に中耳炎などで通院した子の割合",
  "unit": "％",
  "category": "socialsecurity",
  "description": "1歳6か月の子どものうち、この1年間に中耳炎・外耳炎で医療機関に通った割合。",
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
      "description": "1歳半までの1年間に中耳炎などで通院した子の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002516371",
        "table": "116_子ども数・総数に対する割合，都道府県，１年間に医療機関に通った(通っている)病気やけが(複数回答)別",
        "valueColumn": "第2回21世紀出生児縦断調査/中耳炎/外耳炎",
        "dataYear": "2002年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450043 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-toddler-ear-infection --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-toddler-ear-infection --src-dir /tmp/stats47-estat-files --write-local --out /tmp/birth-cohort-toddler-ear-infection.json"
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

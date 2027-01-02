import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const birthCohortAge5ToothDecay: MetricConfig = {
  "key": "birth-cohort-age5-tooth-decay",
  "title": "5歳半までの1年間に虫歯で受診した子の割合",
  "unit": "％",
  "category": "socialsecurity",
  "description": "5歳6か月の子どものうち、この1年間に虫歯で医療機関にかかった割合。",
  "note": "2001年1月と7月に生まれた子どもを毎年追いかける調査で、この回の子どもは5歳6か月。回答は1県あたり数百人から数千人。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "5歳半までの1年間に虫歯で受診した子の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384803",
        "table": "129_子ども数・総数に対する割合，都道府県、１年間に医療機関にかかった（かかっている）病気やけが（複数回答）別",
        "valueColumn": "第6回21世紀出生児縦断調査/この1年間に病院や診療所にかかった(かかっている)病気やけが(複数回答)/う歯〔むし歯〕",
        "dataYear": "2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450043 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-age5-tooth-decay --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric birth-cohort-age5-tooth-decay --src-dir /tmp/stats47-estat-files --write-local --out /tmp/birth-cohort-age5-tooth-decay.json"
      }
    },
    "displayName": "厚生労働省「21世紀出生児縦断調査（平成13年出生児）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450043"
  },
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "同じ質問の県別の表があるのはこの回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2006
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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

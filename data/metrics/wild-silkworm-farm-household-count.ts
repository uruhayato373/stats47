import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wildSilkwormFarmHouseholdCount: MetricConfig = {
  "key": "wild-silkworm-farm-household-count",
  "title": "天蚕を育てる農家の数",
  "unit": "戸",
  "category": "agriculture",
  "description": "緑色の繭を作る日本のガの幼虫 (天蚕・ヤママユ) を育てて繭をとる農家の数。",
  "note": "全国で数十戸だけで、多くの県は0戸になる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「蚕業に関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500506",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "天蚕を育てる農家の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500506",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002657553",
        "table": "項目別統計表_2-6_養蚕_天蚕繭の生産状況",
        "valueColumn": "飼育農/家戸数",
        "dataYear": "2006〜2008年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500506 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wild-silkworm-farm-household-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wild-silkworm-farm-household-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/wild-silkworm-farm-household-count.json"
      }
    },
    "displayName": "農林水産省「蚕業に関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500506"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "蚕業に関する参考統計の県別の表は2008年度の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2006, 2008]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "sericulture-survey",
  "isActive": false
};

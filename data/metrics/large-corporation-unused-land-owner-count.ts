import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeCorporationUnusedLandOwnerCount: MetricConfig = {
  "key": "large-corporation-unused-land-owner-count",
  "title": "県内に使っていない土地を持つ大きな法人の数",
  "unit": "法人",
  "category": "economy",
  "description": "県内に、利用していない土地を所有している大きな法人の数。",
  "note": "対象は資本金1億円以上の大きな法人に限られ、小さな会社の土地は含まない。土地のある県で数えており、本社のある県ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「土地動態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600501",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県内に使っていない土地を持つ大きな法人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600501",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031984919",
        "table": "１．法人の土地所有状況_1-4_土地所在地(55区分)別－資産区分(4区分)別 法人数、面積",
        "valueColumn": "法人数/低・未利用地/1)",
        "dataYear": "2014〜2018年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600501 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric large-corporation-unused-land-owner-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric large-corporation-unused-land-owner-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/large-corporation-unused-land-owner-count.json"
      }
    },
    "displayName": "国土交通省「土地動態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600501"
  },
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "土地動態調査と法人土地・建物基本調査の大きな法人の県別の値は2018年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2018
  },
  "yearFormat": "calendar",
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
  "surveyId": "land-dynamics-survey",
  "isActive": false
};

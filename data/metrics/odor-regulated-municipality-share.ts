import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const odorRegulatedMunicipalityShare: MetricConfig = {
  "key": "odor-regulated-municipality-share",
  "title": "悪臭の規制地域がある市区町村の割合",
  "unit": "％",
  "category": "safetyenvironment",
  "description": "県内の市区町村のうち、悪臭防止法に基づいてにおいを規制する地域を決めている市区町村の割合。",
  "note": "年度末の時点の割合。市区町村の一部の地域だけを規制している場合も1つと数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省「悪臭防止法等施行状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650303",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "悪臭の規制地域がある市区町村の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00650303",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040428957",
        "table": "表２ 都道府県別法に基づく規制地域を有する市区町村数",
        "valueColumn": "地域指定率(%)/(令和6年度末現在)/計",
        "dataYear": "2006〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00650303.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric odor-regulated-municipality-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric odor-regulated-municipality-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/odor-regulated-municipality-share.json"
      }
    },
    "displayName": "環境省「悪臭防止法等施行状況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650303"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "この調査の最も新しい回が2024年度である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
  "surveyId": "odor-prevention-law-status-survey",
  "isActive": false
};

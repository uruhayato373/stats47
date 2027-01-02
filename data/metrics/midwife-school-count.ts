import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const midwifeSchoolCount: MetricConfig = {
  "key": "midwife-school-count",
  "title": "助産師を養成する学校の数",
  "unit": "校",
  "category": "educationsports",
  "description": "助産師の国家試験の受験資格が得られる学校養成所の数。",
  "note": "学校養成所のある県で数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「看護師等学校養成所入学状況及び卒業生就業状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "助産師を養成する学校の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040543246",
        "table": "5_入学状況、都道府県別（助産師）",
        "valueColumn": "入学試験状況/学校数",
        "dataYear": "2007〜2026年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450141.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric midwife-school-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric midwife-school-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/midwife-school-count.json"
      }
    },
    "displayName": "厚生労働省「看護師等学校養成所入学状況及び卒業生就業状況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141"
  },
  "seriesEnd": {
    "lastYear": 2026,
    "reason": "この調査の統計表は、2026年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2017, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "nursing-school-enrolment-survey",
  "isActive": false
};

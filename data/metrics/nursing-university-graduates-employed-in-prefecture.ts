import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nursingUniversityGraduatesEmployedInPrefecture: MetricConfig = {
  "key": "nursing-university-graduates-employed-in-prefecture",
  "title": "看護系大学を出て県内で働く看護師の数",
  "unit": "人",
  "category": "educationsports",
  "description": "看護系大学を卒業して看護師として就業した人のうち、学校と同じ都道府県で就業した人の数。",
  "note": "学校養成所のある県で数え、その年の春に卒業した人の値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「看護師等学校養成所入学状況及び卒業生就業状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "看護系大学を出て県内で働く看護師の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040544205",
        "table": "21-1_卒業生就業状況、都道府県別 １／２（大学）",
        "valueColumn": "県内就業者(再掲)/看護師として就業/総数",
        "dataYear": "2007〜2026年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450141.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric nursing-university-graduates-employed-in-prefecture --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric nursing-university-graduates-employed-in-prefecture --src-dir /tmp/stats47-estat-files --write-local --out /tmp/nursing-university-graduates-employed-in-prefecture.json"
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
    "years": [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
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
  "surveyId": "nursing-school-enrolment-survey",
  "isActive": false
};

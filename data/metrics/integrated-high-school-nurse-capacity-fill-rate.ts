import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const integratedHighSchoolNurseCapacityFillRate: MetricConfig = {
  "key": "integrated-high-school-nurse-capacity-fill-rate",
  "title": "5年一貫の看護師養成校の定員充足率",
  "unit": "％",
  "category": "educationsports",
  "description": "高校の看護科と専攻科を合わせた5年間で看護師を目指す学校の、1学年の定員に対する入学者数の割合。",
  "note": "学校養成所のある県で数える。学校養成所の無い県は値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「看護師等学校養成所入学状況及び卒業生就業状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "5年一貫の看護師養成校の定員充足率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040543276",
        "table": "28-1_入学状況、都道府県別（高等学校・専攻科一貫教育校）",
        "valueColumn": "入学試験状況/充足率",
        "dataYear": "2007〜2026年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450141.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric integrated-high-school-nurse-capacity-fill-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric integrated-high-school-nurse-capacity-fill-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/integrated-high-school-nurse-capacity-fill-rate.json"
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
  "surveyId": "nursing-school-enrolment-survey",
  "isActive": false
};

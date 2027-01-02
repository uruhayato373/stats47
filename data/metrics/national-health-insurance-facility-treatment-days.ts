import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsuranceFacilityTreatmentDays: MetricConfig = {
  "key": "national-health-insurance-facility-treatment-days",
  "title": "国保直営の病院・診療所の診療日数",
  "subtitle": "市町村などが運営する国保直営の病院・診療所",
  "unit": "日",
  "category": "socialsecurity",
  "description": "市町村などが国民健康保険の事業として運営する病院と診療所が1年度に行った診療の延べ日数。",
  "note": "市町村などが国民健康保険の事業として運営する病院と診療所だけを数えた値で、県立病院や民間の病院・診療所は含まない。国民健康保険のほかの医療保険などの診療も含む。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「国民健康保険診療施設年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450395",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "国保直営の病院・診療所の診療日数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450395",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000004519253",
        "table": "3_統計表",
        "valueColumn": "国保直営の病院・診療所の診療日数",
        "dataYear": "2000〜2007年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450395 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-health-insurance-facility-treatment-days --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-health-insurance-facility-treatment-days --src-dir /tmp/stats47-estat-files --write-local --out /tmp/national-health-insurance-facility-treatment-days.json"
      }
    },
    "displayName": "厚生労働省「国民健康保険診療施設年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450395"
  },
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "e-Stat にこの年報の県別の統計表が置かれているのは2007年度分まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2007
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "national-health-insurance-clinic-report",
  "isActive": false
};

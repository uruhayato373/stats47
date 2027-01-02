import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const odorComplaintCount: MetricConfig = {
  "key": "odor-complaint-count",
  "title": "悪臭の苦情の件数",
  "unit": "件",
  "category": "safetyenvironment",
  "description": "工場や店、家庭などから出るいやなにおいについて、1年度に市区町村などの窓口が受け付けた苦情の件数。",
  "note": "悪臭防止法の規制地域の内と外の苦情を合わせる。件数は人口の多い県ほど多くなりやすい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省「悪臭防止法等施行状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650303",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "悪臭の苦情の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00650303",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040428958",
        "table": "表３ 都道府県別苦情件数",
        "valueColumn": "令和6年度苦情件数/規制地域外/合計",
        "dataYear": "2006〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00650303.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric odor-complaint-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric odor-complaint-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/odor-complaint-count.json"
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
  "surveyId": "odor-prevention-law-status-survey",
  "isActive": false
};

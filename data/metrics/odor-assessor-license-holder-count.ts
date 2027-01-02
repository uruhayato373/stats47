import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const odorAssessorLicenseHolderCount: MetricConfig = {
  "key": "odor-assessor-license-holder-count",
  "title": "臭気判定士の人数",
  "unit": "人",
  "category": "safetyenvironment",
  "description": "人の鼻を使ってにおいの強さを測る国家資格「臭気判定士」の免状を持つ人の数。",
  "note": "各年度の3月31日の時点の人数。2019年度と2020年度は県の値の合計が全国の値より1人少ない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省「悪臭防止法等施行状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650303",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "臭気判定士の人数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00650303",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040428967",
        "table": "表12 都道府県別臭気判定士免状の所有者数",
        "valueColumn": "令和6年3月31日現在/免状所有者数",
        "dataYear": "2019〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00650303.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric odor-assessor-license-holder-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric odor-assessor-license-holder-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/odor-assessor-license-holder-count.json"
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
    "from": 2019,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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

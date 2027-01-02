import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeBasedWorkerFullTimeCount: MetricConfig = {
  "key": "home-based-worker-full-time-count",
  "title": "家内労働を専業とする人の数",
  "unit": "人",
  "category": "laborwage",
  "description": "家内労働者のうち、世帯の本業として家内労働に従事する人の数。",
  "note": "2003年の回だけの値である。家計の補助のために働く内職の人や、ほかに本業がある副業の人は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「家内労働概況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450292",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "家内労働を専業とする人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450292",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002423403",
        "table": "4_都道府県別、性及び類型別家内労働者数",
        "valueColumn": "都道府県別、性及び類型別家内労働者数/別/専業/人",
        "dataYear": "2003年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450292.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric home-based-worker-full-time-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric home-based-worker-full-time-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/home-based-worker-full-time-count.json"
      }
    },
    "displayName": "厚生労働省「家内労働概況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450292"
  },
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "男女や働き方の類型を分けた県別の表は、2003年の回のほかに e-Stat の表計算ファイルに無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2003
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
  "surveyId": "home-based-work-survey",
  "isActive": false
};

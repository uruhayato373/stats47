import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hassakuPrefectureReportCultivatedArea: MetricConfig = {
  "key": "hassaku-prefecture-report-cultivated-area",
  "title": "県の報告によるはっさくの栽培面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "はっさくを育てている畑や園地の面積。",
  "note": "特産果樹を調べる統計で、表に載る県だけの値。載っていない県は、作っていないのか報告が無いのかを区別できない。作物統計の同じ題の指標とは、調べる園地の範囲が違い、水準も違う。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産果樹生産動態等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県の報告によるはっさくの栽培面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040426408",
        "table": "特産果樹生産出荷実績調査_2-2_種類別栽培状況（都道府県）_１） かんきつ類の果樹",
        "valueColumn": "栽培面積/ha",
        "dataYear": "2007〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500503.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric hassaku-prefecture-report-cultivated-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric hassaku-prefecture-report-cultivated-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/hassaku-prefecture-report-cultivated-area.json"
      }
    },
    "displayName": "農林水産省「特産果樹生産動態等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "2023年産が e-Stat にある最新の回"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2023
  },
  "yearFormat": "calendar",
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
  "surveyId": "special-fruit-production-survey",
  "isActive": false
};

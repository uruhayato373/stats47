import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workInjuryTreatmentDaysPerCase: MetricConfig = {
  "key": "work-injury-treatment-days-per-case",
  "title": "労災の治療費1件当たりの治療日数",
  "unit": "日",
  "category": "socialsecurity",
  "description": "労災保険の治療費の請求1件につき、治療を受けていた期間の平均の日数。",
  "note": "県は、給付を決めた労働局で分ける。請求ごとの日数の平均で、1人が治るまでの日数ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「労働者災害補償保険事業年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "労災の治療費1件当たりの治療日数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040270718",
        "table": "6_6-2-3",
        "valueColumn": "第6-2-3表保険給付支払状況(都道府県別、平均支払額)/1件当たり/療養日数/日",
        "dataYear": "2019〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450582.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric work-injury-treatment-days-per-case --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric work-injury-treatment-days-per-case --src-dir /tmp/stats47-estat-files --write-local --out /tmp/work-injury-treatment-days-per-case.json"
      }
    },
    "displayName": "厚生労働省「労働者災害補償保険事業年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "労働者災害補償保険事業年報の2024年度の回が e-Stat にある最新の回"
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
  "surveyId": "workers-compensation-annual-report",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalPensionAverageMonthlyAmount: MetricConfig = {
  "key": "national-pension-average-monthly-amount",
  "title": "国民年金の平均受給月額",
  "subtitle": "老齢年金・25年以上",
  "unit": "円",
  "category": "socialsecurity",
  "description": "国民年金の老齢年金を、25年以上の加入期間で受けている人の、1人当たりの月額。",
  "note": "2026年7月末の年額と受給者数から計算した値。全額が支給停止の人は含まない。保険料を納めた期間が長い人の多い県ほど高くなりやすい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「厚生年金保険・国民年金事業月報（速報）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450463",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の老齢年金（25年以上）の年金額を、件数と12か月で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450463",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040530208",
        "table": "統計表10 都道府県別年金支給状況（10-1 総計）",
        "valueColumn": "老齢年金・25年以上（全部支給・一部支給）の年金額 ÷ 件数 ÷ 12",
        "dataYear": "2026年7月末",
        "accessedAt": "2026-12-24",
        "extraction": "原本をSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県と「その他」の合計が、公表の7月の全国値と千円未満の丸めの差（1千円以内）で一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric national-pension-average-monthly-amount --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric national-pension-average-monthly-amount --src-dir /tmp/stats47-source-files --write-local --out /tmp/national-pension-average-monthly-amount.json"
      }
    },
    "displayName": "厚生労働省「厚生年金保険・国民年金事業月報（速報）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450463"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2026,
    "to": 2026
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "pension-insurance-annual-report",
  "isActive": true,
};

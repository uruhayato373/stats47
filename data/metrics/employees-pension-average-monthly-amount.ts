import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employeesPensionAverageMonthlyAmount: MetricConfig = {
  "key": "employees-pension-average-monthly-amount",
  "title": "厚生年金の平均受給月額",
  "subtitle": "老齢年金・基礎年金を含む",
  "unit": "円",
  "category": "socialsecurity",
  "description": "会社員などとして厚生年金に加入した期間が一定以上ある人の、老齢年金の1人当たりの月額。基礎年金の額を含む。",
  "note": "2026年7月末の年額と受給権者数から計算した値。公務員や私立学校の教職員だった期間の分は含まない。現役のころの賃金と加入した期間が長い人の多い県ほど高くなりやすい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「厚生年金保険・国民年金事業月報（速報）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450463",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の老齢年金の年金額と基礎年金額の合計を、受給権者の件数と12か月で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450463",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040530202",
        "table": "統計表4 都道府県別年金受給権者状況（4-1 総計）",
        "valueColumn": "老齢年金の（年金額＋基礎年金額）÷ 件数 ÷ 12",
        "dataYear": "2026年7月末",
        "accessedAt": "2026-12-24",
        "extraction": "原本をSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県と「その他」の合計が、公表の7月の全国値と千円未満の丸めの差（1千円以内）で一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric employees-pension-average-monthly-amount --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric employees-pension-average-monthly-amount --src-dir /tmp/stats47-source-files --write-local --out /tmp/employees-pension-average-monthly-amount.json"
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

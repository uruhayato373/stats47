import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const schoolLunchMonthlyFeeJuniorHigh: MetricConfig = {
  "key": "school-lunch-monthly-fee-junior-high",
  "title": "学校給食費（食材費相当額）の平均月額",
  "subtitle": "公立中学校",
  "description": "公立中学校の給食の食材費に当たる額の、1か月当たりの平均。年間の食材費相当額を11か月で割った額で、完全給食を実施する学校が対象。",
  "note": "各年5月1日現在。食材費に当たる額なので、無償化や補助がある自治体では保護者が払う額と違う。給食の内容や年間の実施回数が県によって違うため、原表は金額を単純に比べることはできないとしている。2021年度までの調査は保護者の負担額を集計していて定義が違うため、載せていない。",
  "unit": "円",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「学校給食実施状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400802",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別学校給食費平均月額の中学校の平均月額を、2回分のファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400802",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040482708",
        "table": "学校給食費調査 第2表 都道府県別学校給食費平均月額",
        "valueColumn": "中学校 平均月額",
        "dataYear": "2023・2025年度（各年5月1日現在）",
        "accessedAt": "2026-12-25",
        "extraction": "2年分のファイルをSHA-256で照合し、見出しと県名の並びを確かめて読む（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の単純平均と原表の「平均」の行の差が2%以内であることを確認（2023年度は単純平均、2025年度は学校数による加重平均で、2025年度の差は1.0%）。金額の定義は各年度の第1表の注で確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric school-lunch-monthly-fee-junior-high --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric school-lunch-monthly-fee-junior-high --src-dir /tmp/stats47-source-files --write-local --out /tmp/school-lunch-monthly-fee-junior-high.json"
      }
    },
    "displayName": "文部科学省「学校給食実施状況等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400802"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2025
  },
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "school-lunch-survey",
  "isActive": true
};

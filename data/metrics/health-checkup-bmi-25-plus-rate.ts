import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthCheckupBmi25PlusRate: MetricConfig = {
  "key": "health-checkup-bmi-25-plus-rate",
  "title": "BMIが25以上の人の割合",
  "subtitle": "特定健診の受診者（40〜74歳）",
  "description": "特定健診の検査で、BMI（体重を身長の2乗で割った値）が25以上だった人の割合（男女合計、年度末年齢40〜74歳）。",
  "note": "第11回NDBオープンデータの2023年度特定健診受診者。受診者の住所地（郵便番号）による都道府県別。年齢調整していない粗割合なので、受診者の年齢構成の違いを含む。都道府県判別不可を県へ配分しない。特定健診を受けた人の検査値で、全県民の割合ではなく、病気の診断でもない。分母は同じ検査の値がある人の合計。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "厚生労働省「第11回NDBオープンデータ」特定健診の検査項目",
    "url": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000177221_00017.html",
    "config": {
      "source": {
        "name": "第11回NDBオープンデータ 特定健診の検査項目",
        "url": "https://www.mhlw.go.jp/content/12400000/001711940.zip"
      },
      "provenance": {
        "url": "https://www.mhlw.go.jp/content/12400000/001711940.zip",
        "sha256": "1b25ff94d1682297bf567a650c5f8d6d3930289ced1f5870edea15dc29465a8a",
        "table": "07_特定健診_検査項目/BMI　都道府県別性年齢階級別分布.xlsx",
        "valueColumn": "BMIシート J=男性中計、R=女性中計。各県の検査値階層別の人数。",
        "dataYear": "2023年度特定健診",
        "accessedAt": "2026-12-22",
        "extraction": "ZIPと指定XLSXのSHA固定。47県の男女中計で、40.0以上から25.0以上30.0未満までの4階層の人数÷全階層の人数×100。年齢別は10未満の秘匿があるので使わず、全年齢が数値の行だけ中計と照合。",
        "verification": "47県の全階層で男女中計が10以上の整数、分母正、0<割合<100。県判別不可を県へ混ぜない。",
        "restore": "node --import tsx .claude/scripts/themes/ingest-ndb-questionnaire.mjs --write-local"
      },
      "archiveMember": "07_特定健診_検査項目/BMI　都道府県別性年齢階級別分布.xlsx",
      "memberSha256": "e66b51a82ff446dbc40db9d7fa1b91aa2d3ba08ffda996b6f07a57aa7a608854"
    }
  },
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "保険者からNDBへ収載された特定健診の行政記録を集計した公開データであり、独立した標本調査ではない。",
  "isActive": false
};

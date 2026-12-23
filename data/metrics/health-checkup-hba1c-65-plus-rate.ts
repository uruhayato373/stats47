import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthCheckupHba1c65PlusRate: MetricConfig = {
  "key": "health-checkup-hba1c-65-plus-rate",
  "title": "HbA1cが6.5%以上の人の割合",
  "subtitle": "特定健診の受診者（40〜74歳）",
  "description": "特定健診の検査で、HbA1c（過去1〜2か月の血糖の状態を示す値）が6.5%以上だった人の割合（男女合計、年度末年齢40〜74歳）。",
  "note": "第11回NDBオープンデータの2023年度特定健診受診者。受診者の住所地（郵便番号）による都道府県別。年齢調整していない粗割合なので、受診者の年齢構成の違いを含む。都道府県判別不可を県へ配分しない。特定健診を受けた人の検査値で、全県民の割合ではなく、病気の診断でもない。分母は同じ検査の値がある人の合計。HbA1cの検査値がある人は特定健診の受診者の78.5%で、県別では青森県56.4%から石川県88.1%まで差があるため、順位の比較には注意が必要。",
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
        "table": "07_特定健診_検査項目/HbA1C　都道府県別性年齢階級別分布.xlsx",
        "valueColumn": "HbA1Cシート J=男性中計、R=女性中計。各県の検査値階層別の人数。",
        "dataYear": "2023年度特定健診",
        "accessedAt": "2026-12-22",
        "extraction": "ZIPと指定XLSXのSHA固定。47県の男女中計で、8.4以上から6.5以上8.0未満までの3階層の人数÷全階層の人数×100。年齢別は10未満の秘匿があるので使わず、全年齢が数値の行だけ中計と照合。",
        "verification": "47県の全階層で男女中計が10以上の整数、分母正、0<割合<100。県判別不可を県へ混ぜない。",
        "restore": "node --import tsx .claude/scripts/themes/ingest-ndb-questionnaire.mjs --write-local"
      },
      "archiveMember": "07_特定健診_検査項目/HbA1C　都道府県別性年齢階級別分布.xlsx",
      "memberSha256": "5af1a912b65462f20543cfb5c76428651c330e2f17275adcb5bc3f841313d059"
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
  "isActive": true
};

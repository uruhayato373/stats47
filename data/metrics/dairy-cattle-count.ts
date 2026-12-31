import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyCattleCount: MetricConfig = {
  "key": "dairy-cattle-count",
  "title": "乳用牛飼養頭数",
  "subtitle": "乳用牛（めす）の飼養頭数合計",
  "description": "搾乳を目的とする乳用牛（めす）の都道府県別飼養頭数。牛個体識別全国データベース等を用いた畜産統計の集計。",
  "note": "調査年の2月1日現在。乳用牛飼養戸数とは数える対象 (頭と飼養者) が違う。丸めにより全国値と47県合計は一致しない場合がある。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047181",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
    },
    "displayName": "畜産統計調査",
    "url": "https://www.maff.go.jp/j/tokei/kouhyou/tikusan/",
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004041844",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004041844"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002115653",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002115653"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  // 表を令和7年 (2025) 版 0004047181 に差し替えたため 2025 単年。
  // 旧表 0003238330 は全年 46 県で **北海道が欠落**していた (都府県のみの表)。
  "years": {
    "from": 2023,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "頭/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "頭/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "surveyId": "livestock-statistics",
  "isActive": true,
};

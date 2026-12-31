import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const convenienceStoreSalesMonthly: MetricConfig = {
  "key": "convenience-store-sales-monthly",
  "title": "コンビニエンスストア販売額（都道府県別・年計）",
  "subtitle": "月次",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004032502",
    "cdCat01": "0101300",
    "cdCat02": "01040100",
    "cdCat03": "01030100",
    "timeScope": "annual",
    "displayName": "コンビニエンスストア販売額（都道府県別・年計）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004032502",
  },
  "supplementalSources": [
    {
      "years": [
        2019,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004013856",
        "cdCat01": "0101300",
        "cdCat02": "01040100",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004013856"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004010382",
        "cdCat01": "0101300",
        "cdCat02": "01040100",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004010382"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004009962",
        "cdCat01": "0101300",
        "cdCat02": "01040100",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004009962"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026199",
        "cdCat01": "0101300",
        "cdCat02": "01040100",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "コンビニエンスストア販売額（都道府県別・年計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026199"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2017,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "isActive": true,
};

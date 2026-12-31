import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const drugstoreStoreCount: MetricConfig = {
  "key": "drugstore-store-count",
  "title": "ドラッグストア店舗数",
  "description": "経済産業省の商業動態統計で調べた、ドラッグストアの店舗数。店のある都道府県ごとに集計している。",
  "note": "調査の対象は日本標準産業分類の「ドラッグストア」を50店舗以上持つか、その年間販売額が100億円以上の企業で、これより小さい企業の店は入らない（対象の条件は総務省の2014年の資料 https://www.soumu.go.jp/main_sosiki/singi/toukei/kigyou/kigyou_43/siryou_1b.pdf 、2026-12-30確認）。",
  "unit": "店",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004032508",
    "cdCat01": "0105200",
    "cdCat02": "01040200",
    "cdCat03": "01030100",
    "timeScope": "annual",
    "displayName": "商業動態統計調査",
    "url": "https://www.meti.go.jp/statistics/tyo/syoudou/",
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003343986",
        "cdCat01": "110",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003343986"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004013862",
        "cdCat01": "0105200",
        "cdCat02": "01040200",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004013862"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004010388",
        "cdCat01": "0105200",
        "cdCat02": "01040200",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004010388"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004009969",
        "cdCat01": "0105200",
        "cdCat02": "01040200",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004009969"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026205",
        "cdCat01": "0105200",
        "cdCat02": "01040200",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026205"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2014,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
    ]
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
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "店/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "店/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "groupKey": "drugstore-store-count",
  "isActive": true,
};

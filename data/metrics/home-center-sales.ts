import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeCenterSales: MetricConfig = {
  "key": "home-center-sales",
  "title": "ホームセンター販売額",
  "description": "経済産業省の商業動態統計で調べた、ホームセンターの1年間の販売額。店のある都道府県ごとに集計している。",
  "note": "調査の対象は日本標準産業分類の「ホームセンター」を10店舗以上持つか、その年間販売額が200億円以上の企業で、これより小さい企業の店は入らない（対象の条件は総務省の2014年の資料 https://www.soumu.go.jp/main_sosiki/singi/toukei/kigyou/kigyou_43/siryou_1b.pdf 、2026-12-30確認）。鹿児島県と沖縄県は、企業の秘密を守るため2022〜2024年とも値が公表されておらず、順位は45都道府県のもの。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004032511",
    "cdCat01": "0101300",
    "cdCat02": "01040110",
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
        "statsDataId": "0003344033",
        "cdCat01": "100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003344033"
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
        "statsDataId": "0004013865",
        "cdCat01": "0101300",
        "cdCat02": "01040110",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004013865"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004009973",
        "cdCat01": "0101300",
        "cdCat02": "01040110",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004009973"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026208",
        "cdCat01": "0101300",
        "cdCat02": "01040110",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026208"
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
    "conversionFactor": 0.01,
    "decimalPlaces": 0,
    "displayUnit": "億円",
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "百万円/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "百万円/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "groupKey": "home-center-sales",
  "isActive": true,
};

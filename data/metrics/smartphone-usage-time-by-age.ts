import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphoneUsageTimeByAge: MetricConfig = {
  "key": "smartphone-usage-time-by-age",
  "title": "スマートフォン・パソコン使用者の推定人口（10歳以上・週全体・総数）",
  "unit": "千人",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457306",
    "cdTab": "202101A02",
    "cdCat03": "0",
    "cdCat04": "00",
    "cdCat01": "1",
    "cdCat02": "0",
    "displayName": "スマートフォン・パソコン使用者の推定人口（10歳以上・週全体・総数）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457306",
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198655",
        "cdCat06": "H02",
        "cdCat01": "1",
        "cdTab": "2016A7",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat05": "00",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198655"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2016,
      2021
    ]
  },
  "yearFormat": "fiscal",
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

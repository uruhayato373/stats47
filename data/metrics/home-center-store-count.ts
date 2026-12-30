import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeCenterStoreCount: MetricConfig = {
  "key": "home-center-store-count",
  "title": "ホームセンター店舗数",
  "description": "経済産業省の商業動態統計で調べた、ホームセンターの店舗数。店のある都道府県ごとに集計している。",
  "note": "調査の対象は日本標準産業分類の「ホームセンター」を10店舗以上持つか、その年間販売額が200億円以上の企業で、これより小さい企業の店は入らない（対象の条件は総務省の2014年の資料 https://www.soumu.go.jp/main_sosiki/singi/toukei/kigyou/kigyou_43/siryou_1b.pdf 、2026-12-30確認）。",
  "unit": "店",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004032511",
    "cdCat01": "0105200",
    "cdCat02": "01040200",
    "cdCat03": "01030100",
    "timeScope": "annual",
    "displayName": "商業動態統計調査",
    "url": "https://www.meti.go.jp/statistics/tyo/syoudou/",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2022,
    "to": 2024,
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
  "groupKey": "home-center-store-count",
  "isActive": false,
};

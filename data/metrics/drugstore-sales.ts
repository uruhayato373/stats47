import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const drugstoreSales: MetricConfig = {
  "key": "drugstore-sales",
  "title": "ドラッグストア販売額",
  "description": "経済産業省の商業動態統計で調べた、ドラッグストアの1年間の販売額。店のある都道府県ごとに集計している。",
  "note": "調査の対象は日本標準産業分類の「ドラッグストア」を50店舗以上持つか、その年間販売額が100億円以上の企業で、これより小さい企業の店は入らない（対象の条件は総務省の2014年の資料 https://www.soumu.go.jp/main_sosiki/singi/toukei/kigyou/kigyou_43/siryou_1b.pdf 、2026-12-30確認）。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004032508",
    "cdCat01": "0101300",
    "cdCat02": "01040110",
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
  "groupKey": "drugstore-sales",
  "isActive": false,
};

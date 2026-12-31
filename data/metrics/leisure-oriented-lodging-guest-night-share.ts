import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const leisureOrientedLodgingGuestNightShare: MetricConfig = {
  "key": "leisure-oriented-lodging-guest-night-share",
  "title": "観光客が中心の宿に泊まった人の割合",
  "description": "延べ宿泊者数のうち、観光目的の客が50％以上を占める宿泊施設に泊まった分の割合。",
  "note": "宿泊者ごとの目的ではなく、施設を客の目的の割合で分けた値。",
  "unit": "％",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313977",
    "cdCat01": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "140"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "timeScope": "annual",
    "displayName": "宿泊旅行統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313977"
  },
  "denominator": "none",
  "surveyId": "accommodation-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この区分の2016年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

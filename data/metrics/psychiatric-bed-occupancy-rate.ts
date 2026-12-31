import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const psychiatricBedOccupancyRate: MetricConfig = {
  "key": "psychiatric-bed-occupancy-rate",
  "title": "精神病床の利用率",
  "description": "病院の精神病床の利用率（病床利用率）。",
  "note": "病院の所在地で数える。全部の病床を合わせた利用率とは別の値。病床の種類で分けた値で、精神科病院全体の利用率とは違う。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045409",
    "cdTab": "290",
    "cdCat01": "110",
    "displayName": "病院報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004045409"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004029028",
        "cdTab": "290",
        "cdCat01": "110",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004029028"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024168",
        "cdTab": "290",
        "cdCat01": "110",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024168"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019980",
        "cdTab": "290",
        "cdCat01": "110",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019980"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "hospital-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};

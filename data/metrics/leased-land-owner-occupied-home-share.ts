import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const leasedLandOwnerOccupiedHomeShare: MetricConfig = {
  "key": "leased-land-owner-occupied-home-share",
  "title": "持ち家のうち借地などに建つ家の割合",
  "description": "持ち家に住む世帯のうち、敷地を借地などで使っている世帯の割合。",
  "note": "世帯が住んでいる都道府県で集計した値で、県外に持つ土地も含む。標本調査にもとづく推計値。敷地が同居していない親族などの名義の場合は含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003365953",
    "cdTab": "100",
    "cdCat01": "110",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "150"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003365953"
  },
  "denominator": "none",
  "surveyId": "household-land-statistics",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、世帯土地統計の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
  "isActive": true
};

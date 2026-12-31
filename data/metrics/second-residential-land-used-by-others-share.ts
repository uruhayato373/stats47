import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const secondResidentialLandUsedByOthersShare: MetricConfig = {
  "key": "second-residential-land-used-by-others-share",
  "title": "自宅の敷地以外に持つ宅地のうち他の世帯や法人が使う割合",
  "description": "世帯が持つ住まいの敷地以外の宅地などのうち、別居の配偶者や親などを除く、他の世帯や法人が使っているものの割合（件数）。",
  "note": "世帯が住んでいる都道府県で集計した値で、県外に持つ土地も含む。標本調査にもとづく推計値。対象は現在住んでいる住居の敷地以外の宅地など。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350232",
    "cdTab": "220",
    "cdCat01": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350232"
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

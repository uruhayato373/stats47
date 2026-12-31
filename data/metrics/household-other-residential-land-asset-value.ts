import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdOtherResidentialLandAssetValue: MetricConfig = {
  "key": "household-other-residential-land-asset-value",
  "title": "世帯が持つ住まい以外の宅地の資産額",
  "description": "世帯が所有する、いま住んでいる住宅の敷地以外の宅地などの資産額の合計。",
  "note": "土地がある都道府県で集計した値。標本調査にもとづく推計値。資産額は調査時点の評価にもとづく推計。",
  "unit": "億円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003349812",
    "valueScale": 10,
    "cdCat01": "100",
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003349812"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "億円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

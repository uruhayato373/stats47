import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateFactoryWarehouseSiteAssetValue: MetricConfig = {
  "key": "corporate-factory-warehouse-site-asset-value",
  "title": "法人が持つ工場・倉庫の土地の資産額",
  "description": "法人が事業用に所有する宅地などのうち、工場・倉庫に使っている土地の資産額。",
  "note": "土地がある都道府県で数えた値。標本調査にもとづく推計値で、国と地方公共団体は含まない。",
  "unit": "億円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003186354",
    "areaRemap": "single-prefecture-region",
    "valueScale": 10,
    "cdCat01": "140",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003186354"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、この内訳の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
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

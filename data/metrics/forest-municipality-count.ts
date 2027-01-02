import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestMunicipalityCount: MetricConfig = {
  "key": "forest-municipality-count",
  "title": "林野がある市区町村の数",
  "subtitle": "総数",
  "description": "農林業センサスの農山村地域調査で、区域内に林野 (森林と草地) がある市区町村の数。",
  "note": "政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。林野の無い市区町村は含まない。市町村合併で市区町村の総数が減っているため、年をまたいで増減を読むときは注意する。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931570",
    "cdCat02": "001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931570"
  },
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003279492",
        "cdCat01": "100",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279492"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う",
      "areaRemap": "single-prefecture-region"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003196882",
        "cdCat01": "100",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196882"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    }
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-75-or-more",
        "label": "林野率75%以上"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-81-or-more",
        "label": "林野率81%以上"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-under-10",
        "label": "林野率10%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-10-to-20",
        "label": "林野率10〜20%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-20-to-30",
        "label": "林野率20〜30%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-30-to-40",
        "label": "林野率30〜40%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-40-to-50",
        "label": "林野率40〜50%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-50-to-60",
        "label": "林野率50〜60%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-60-to-70",
        "label": "林野率60〜70%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-70-to-80",
        "label": "林野率70〜80%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-80-to-90",
        "label": "林野率80〜90%未満"
      },
      {
        "type": "series",
        "metric": "forest-municipality-count-forest-ratio-90-or-more",
        "label": "林野率90%以上"
      }
    ]
  },
  "denominator": "none",
  "isActive": true
};

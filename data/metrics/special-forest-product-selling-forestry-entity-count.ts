import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialForestProductSellingForestryEntityCount: MetricConfig = {
  "key": "special-forest-product-selling-forestry-entity-count",
  "title": "山菜などの特用林産物を売った林業経営体の数",
  "description": "過去1年間にきのこ・山菜・木炭などの特用林産物を販売した林業経営体の数。",
  "note": "林業経営体 (保有山林3ha以上で継続して手入れをする世帯や法人、作業を請け負う事業者など) の値。小さな山持ちは含まない。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926087",
    "cdCat02": "007",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926087"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072891",
    "cdCat02": "1007",
    "areaTables": "agri-census-2020-51",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072891"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2010,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168837",
        "cdCat01": "007",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168837"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061403",
        "cdCat01": "007",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061403"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

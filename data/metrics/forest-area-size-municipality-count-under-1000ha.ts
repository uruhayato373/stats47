import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestAreaSizeMunicipalityCountUnder1000ha: MetricConfig = {
  "key": "forest-area-size-municipality-count-under-1000ha",
  "title": "林野面積の規模別の市区町村の数",
  "subtitle": "1,000ha未満",
  "description": "農林業センサスの農山村地域調査で、区域内の林野面積が1,000ha未満の市区町村の数。",
  "note": "政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。林野の無い市区町村は含まない。該当する市区町村の無い県は順位に出ない。市町村合併で市区町村の総数が減っているため、年をまたいで増減を読むときは注意する。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931569",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931569"
  },
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003196900",
        "cdCat01": "120",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196900"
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
        "metric": "forest-area-size-municipality-count-1000-to-5000ha",
        "label": "1,000〜5,000ha未満"
      },
      {
        "type": "series",
        "metric": "forest-area-size-municipality-count-5000-to-10000ha",
        "label": "5,000〜10,000ha未満"
      },
      {
        "type": "series",
        "metric": "forest-area-size-municipality-count-10000-to-15000ha",
        "label": "10,000〜15,000ha未満"
      },
      {
        "type": "series",
        "metric": "forest-area-size-municipality-count-15000-to-20000ha",
        "label": "15,000〜20,000ha未満"
      },
      {
        "type": "series",
        "metric": "forest-area-size-municipality-count-20000-to-30000ha",
        "label": "20,000〜30,000ha未満"
      },
      {
        "type": "series",
        "metric": "forest-area-size-municipality-count-30000-to-50000ha",
        "label": "30,000〜50,000ha未満"
      },
      {
        "type": "series",
        "metric": "forest-area-size-municipality-count-50000ha-or-more",
        "label": "50,000ha以上"
      }
    ]
  },
  "denominator": "none",
  "isActive": true
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialDistrictLandArea: MetricConfig = {
  "key": "industrial-district-land-area",
  "title": "工業地区の面積",
  "description": "工業統計調査の工業地区編で、工業地区 (市町村を束ねた区分) の面積を都道府県ごとに合計した値。",
  "note": "都道府県の総面積とほぼ同じだが、総面積の指標とは少し値が異なる。2013年は東京都の値が前後の年と大きく違うため載せていない。",
  "unit": "km²",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003145990",
    "cdCat01": "010000000",
    "cdCat02": "00",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003145990"
  },
  "supplementalSources": [
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097942",
        "cdCat01": "010000000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097942"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094951",
        "cdCat01": "010000000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086672",
        "cdCat01": "010000000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086672"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031588",
        "cdCat01": "010000000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031588"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014160",
        "cdCat01": "010000000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014160"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    }
  ],
  "surveyId": "industrial-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2008,
      2009,
      2010,
      2012,
      2014
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "yearExclusions": [
    {
      "years": [
        2013
      ],
      "kind": "value-error",
      "reason": "原表 (0003131538) の東京都の面積が 2717.35 で、2012年の 2179.06・2014年の 2186.08 と大きく違う"
    }
  ],
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

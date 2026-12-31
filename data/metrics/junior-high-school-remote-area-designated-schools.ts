import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolRemoteAreaDesignatedSchools: MetricConfig = {
  "key": "junior-high-school-remote-area-designated-schools",
  "title": "へき地の公立中学校の数",
  "description": "交通や生活の条件が悪い土地にあるとして、へき地等学校に指定された公立中学校の数。",
  "note": "公立学校だけの値で、国立と私立は含まない。指定の基準に当てはまる学校を都道府県が条例で定める。分校も1校と数える。",
  "unit": "校",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003180760",
    "cdCat01": "010",
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003180760"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142175",
        "cdCat01": "010",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142175"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104044",
        "cdCat01": "010",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104044"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065550",
        "cdCat01": "010",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065550"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046126",
        "cdCat01": "010",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046126"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058616",
        "cdCat01": "010",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058616"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2013,
      2014,
      2015,
      2016
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
        "unit": "校/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

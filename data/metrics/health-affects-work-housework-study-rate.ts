import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthAffectsWorkHouseworkStudyRate: MetricConfig = {
  "key": "health-affects-work-housework-study-rate",
  "title": "健康の問題で仕事・家事・学業に影響がある人の割合",
  "description": "6歳以上の人口千人あたりで、健康上の問題により仕事、家事、学業に影響がある人の数。",
  "note": "2022年の大規模調査の値。入院している人は含まない。抽出調査で、人数は千人単位の推計値。",
  "unit": "人（人口千対）",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041081",
    "cdTab": "3360",
    "cdCat01": "140",
    "cdCat02": "130",
    "cdCat03": "1",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041081"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003442414",
        "cdTab": "3360",
        "cdCat01": "140",
        "cdCat02": "130",
        "cdCat03": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003442414"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003201689",
        "cdTab": "594",
        "cdCat02": "140",
        "cdCat03": "130",
        "cdCat01": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201689"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169467",
        "cdTab": "3360",
        "cdCat02": "140",
        "cdCat03": "130",
        "cdCat01": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169467"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2016,
      2019,
      2022
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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

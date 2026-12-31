import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const doctorateAgriResearcherShare: MetricConfig = {
  "key": "doctorate-agri-researcher-share",
  "title": "公設試験場の博士号を持つ研究者の割合",
  "description": "都道府県の農林水産の試験研究機関の研究職員のうち、博士の学位を持つ人の割合。",
  "note": "都道府県が設置する農林水産の試験研究機関の分。国や大学の研究機関は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388233",
    "cdTab": "210",
    "cdCat01": "100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "農林水産関係試験研究機関基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388233"
  },
  "denominator": "none",
  "surveyId": "agricultural-research-institute-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の同じ項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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

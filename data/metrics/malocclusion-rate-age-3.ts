import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const malocclusionRateAge3: MetricConfig = {
  "key": "malocclusion-rate-age-3",
  "title": "かみ合わせに異常のある3歳児の割合",
  "description": "市区町村の3歳児歯科健診を受けた子どものうち、咬合異常があるとされた子の割合。",
  "note": "2022年度の集計。市区町村が実施した幼児歯科健診を受けた子どもが分母で、受けていない子どもは含まない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065645",
    "cdTab": "130,920",
    "cdCat01": "120",
    "cdCat02": "100",
    "cdCat03": "250",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "210"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065645"
  },
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
  "isActive": true,
};

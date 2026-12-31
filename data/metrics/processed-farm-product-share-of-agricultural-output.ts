import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const processedFarmProductShareOfAgriculturalOutput: MetricConfig = {
  "key": "processed-farm-product-share-of-agricultural-output",
  "title": "農業産出額に占める加工農産物の割合",
  "description": "県の農業産出額のうち、加工農産物が占める割合。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001894252",
    "cdCat02": "023",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "生産農業所得統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001894252"
  },
  "denominator": "none",
  "surveyId": "agricultural-income-statistics",
  "supplementalSources": [
    {
      "years": [
        2014,
        2015,
        2016,
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003273643",
        "cdCat01": "360",
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003273643"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Statのデータベースに2018年より後の県別の構成割合の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2018
  },
  "yearFormat": "calendar",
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

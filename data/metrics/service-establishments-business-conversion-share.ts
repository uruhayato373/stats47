import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const serviceEstablishmentsBusinessConversionShare: MetricConfig = {
  "key": "service-establishments-business-conversion-share",
  "title": "別の事業から転業したサービス業事業所の割合",
  "description": "サービス業の事業所のうち、ほかの事業からの転換で開いた事業所の割合。",
  "note": "2004年の調査で対象にしたサービス業などの民営事業所の合計。標本調査の推計値。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120291",
    "cdCat01": "000",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "005"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120291"
  },
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "サービス業基本調査は2004年の第4回調査を最後に廃止され、経済センサスに引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2004
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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

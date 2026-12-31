import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementIrrigationChannelAbsenceFeeShare: MetricConfig = {
  "key": "rural-settlement-irrigation-channel-absence-fee-share",
  "title": "水路の共同作業を休むとお金を払う決まりがある集落の割合",
  "description": "用排水路を共同で管理する農業集落のうち、作業を休むと出不足金を払う決まりがある割合。",
  "note": "農業集落 (農家が協力して生活や生産をしてきた地域のまとまり) を単位にした調査の値。値は10集落単位に丸めてあり、集落の少ない都府県は誤差が大きい。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279547",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0080",
    "cdCat02": "110",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "190"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279547"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2005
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

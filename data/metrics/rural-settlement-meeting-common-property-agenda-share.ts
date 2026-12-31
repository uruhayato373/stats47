import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementMeetingCommonPropertyAgendaShare: MetricConfig = {
  "key": "rural-settlement-meeting-common-property-agenda-share",
  "title": "共有財産の管理を話し合う集落の割合",
  "description": "寄り合いを開いた農業集落のうち、集落の共有財産や共用の施設の管理を議題にした割合。",
  "note": "農業集落 (農家が協力して生活や生産をしてきた地域のまとまり) を単位にした調査の値。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931614",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "004"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931614"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003196906",
        "cdTab": "0080",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "130"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196906"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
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

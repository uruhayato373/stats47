import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governorMayorOfficeMeetingParticipants: MetricConfig = {
  "key": "governor-mayor-office-meeting-participants",
  "title": "知事や市町村長の部局が主催する集会や行事の参加者数",
  "description": "自治体の首長部局が主催した諸集会の参加者数。",
  "note": "都道府県と市町村の首長部局が対象。調査の前年度1年間の実績。参加者数は延べ人数。共催は含まない。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223177",
    "cdCat01": "280",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "00000100",
        "00000200"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003223177"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021814",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "020",
            "060"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021814"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079751",
        "cdCat01": "280",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "00000100",
            "00000200"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079751"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2010,
      2014
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "type": "series",
        "metric": "governor-mayor-office-meeting-participants-including-cosponsored",
        "label": "主催と共催"
      }
    ]
  },
  "isActive": true
};

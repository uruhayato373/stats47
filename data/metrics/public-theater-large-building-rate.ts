import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicTheaterLargeBuildingRate: MetricConfig = {
  "key": "public-theater-large-building-rate",
  "title": "延べ面積5000平方メートル以上の公立の劇場・音楽堂の割合",
  "description": "公立の劇場・音楽堂等のうち、建物の延べ面積が5000平方メートル以上の施設の割合。",
  "note": "公立の劇場・音楽堂等が対象。調査年の10月1日現在の状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348980",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "440",
        "450",
        "460",
        "470",
        "480"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348980"
  },
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080017",
        "cdCat01": "160",
        "cdTab": "320",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "010"
          ],
          "numeratorCodes": [
            "440",
            "450",
            "460",
            "470",
            "480"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080017"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2015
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

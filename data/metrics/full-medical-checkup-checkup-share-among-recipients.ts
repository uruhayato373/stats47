import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fullMedicalCheckupCheckupShareAmongRecipients: MetricConfig = {
  "key": "full-medical-checkup-checkup-share-among-recipients",
  "title": "健診を受けた人のうち人間ドックを受けた人の割合",
  "subtitle": "20歳以上",
  "description": "20歳以上で過去1年間に健診などを受けた人のうち、人間ドックを受けた人の割合。",
  "note": "3年に1度の大規模調査の値。抽出調査で、推計値。受診の機会は複数回答。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003442405",
    "cdTab": "3170",
    "cdCat02": "120",
    "cdCat03": "110",
    "cdCat04": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00040"
      ],
      "denominatorCodes": [
        "00000"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003442405"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003201668",
        "cdTab": "3170",
        "cdCat02": "120",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00040"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201668"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136258",
        "cdTab": "1160",
        "cdCat02": "010",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "6"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136258"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003045677",
        "cdCat03": "1",
        "cdCat04": "1",
        "cdTab": "3170",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "2"
          ],
          "numeratorCodes": [
            "6"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003045677"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004052345",
        "cdCat03": "1",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "6"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004052345"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002041072",
        "cdTab": "3170",
        "cdCat02": "120",
        "cdCat03": "110",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00040"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002041072"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "e-Stat のデータベースに2022年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
      2007,
      2010,
      2016,
      2019,
      2022
    ]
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

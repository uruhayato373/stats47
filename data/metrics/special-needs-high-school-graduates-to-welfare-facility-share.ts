import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNeedsHighSchoolGraduatesToWelfareFacilityShare: MetricConfig = {
  "key": "special-needs-high-school-graduates-to-welfare-facility-share",
  "title": "特別支援学校の卒業後に福祉施設に通う人の割合",
  "description": "特別支援学校の高等部の卒業者のうち、社会福祉施設などに入る、または通う人の割合。",
  "note": "値は学校のある都道府県のもの。その年の3月に卒業した人について、5月1日現在で調べた。特別支援学校（国公私立）が対象。小学校や中学校の特別支援学級は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003191267",
    "cdCat01": "002",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "271"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003191267"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142952",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "271"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142952"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105991",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "271"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105991"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2011, 2012, 2013],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066205",
        "cdTab": "0000000410",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "271"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066205"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003023826",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "220"
          ],
          "denominatorCodes": [
            "10"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003023826"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2016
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

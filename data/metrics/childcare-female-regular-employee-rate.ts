import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childcareFemaleRegularEmployeeRate: MetricConfig = {
  "key": "childcare-female-regular-employee-rate",
  "title": "子育て中に正社員で働く女性の割合",
  "description": "未就学児の育児をしている女性の雇用者のうち、正規の職員・従業員の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。「育児をしている」は、小学校入学前の子の育児をいう。孫やきょうだいの子の世話は含まない。分母の雇用者には役員を含む。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008580",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "0",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "21"
      ],
      "denominatorCodes": [
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008580"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222873",
        "cdTab": "001-2017",
        "cdCat01": "2",
        "cdCat02": "1",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "11"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222873"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086545",
        "cdCat03": "002",
        "cdCat01": "001",
        "cdTab": "001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "015"
          ],
          "denominatorCodes": [
            "012"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086545"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2017,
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

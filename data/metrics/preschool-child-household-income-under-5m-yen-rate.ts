import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const preschoolChildHouseholdIncomeUnder5mYenRate: MetricConfig = {
  "key": "preschool-child-household-income-under-5m-yen-rate",
  "title": "世帯年収500万円未満の子育て世帯の割合(6歳未満)",
  "description": "6歳未満の子どもがいる夫婦と子どもの世帯のうち、世帯の年間収入が500万円未満の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。世帯所得は世帯主と親族の世帯員が1年間に得た税込み収入の合計。所得の階級が不詳の世帯は分母から除く。親と同居する世帯は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008624",
    "cdTab": "003-2022",
    "cdCat01": "0",
    "cdCat02": "31",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10",
        "11",
        "12",
        "13",
        "14"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008624"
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
        "statsDataId": "0003222878",
        "cdTab": "003-2017",
        "cdCat01": "31",
        "cdCat03": "0",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "01",
            "02",
            "03",
            "04",
            "05"
          ],
          "denominatorCodes": [
            "01",
            "02",
            "03",
            "04",
            "05",
            "06",
            "07",
            "08",
            "09",
            "10",
            "11",
            "12",
            "13",
            "14"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086547",
        "cdTab": "006",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "004",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013",
            "014"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086547"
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
  "isActive": true
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dualEarnerCoupleHouseholdIncome10mYenPlusRate: MetricConfig = {
  "key": "dual-earner-couple-household-income-10m-yen-plus-rate",
  "title": "世帯年収1,000万円以上の共働き夫婦の割合",
  "description": "夫婦ともに仕事をしている世帯のうち、世帯の年間収入が1,000万円以上の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。世帯所得は世帯主と親族の世帯員が1年間に得た税込み収入の合計。所得の階級が不詳の世帯は分母から除く。夫婦のみの世帯と、親や子どもと暮らす夫婦の世帯が対象。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008624",
    "cdTab": "003-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat04": "1",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11",
        "12",
        "13",
        "14"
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
        "cdCat04": "1",
        "cdCat01": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "11",
            "12",
            "13",
            "14"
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
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const seismicPerformanceInsufficientDiagnosisRate: MetricConfig = {
  "key": "seismic-performance-insufficient-diagnosis-rate",
  "title": "耐震診断で耐震性が足りないと分かった持ち家の割合",
  "description": "調査の前の約5年間に耐震診断をした持ち家のうち、耐震性が確保されていなかった住宅の割合。",
  "note": "分母は耐震診断をした持ち家だけで、診断していない持ち家は含まない。住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025561",
    "cdCat01": "0",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025561"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407762",
        "cdTab": "07-2018",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "102"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407762"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103931",
        "cdTab": "03",
        "cdCat01": "00000",
        "cdCat07": "00001",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00003"
          ],
          "denominatorCodes": [
            "00001"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103931"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2013,
      2018,
      2023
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const earthquakeRenovationRate: MetricConfig = {
  "key": "earthquake-renovation-rate",
  "title": "耐震改修工事実施率",
  "subtitle": "調査前の約5年間に耐震改修工事をした持ち家の割合",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025528",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": ["1"],
      "denominatorCodes": ["0"],
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.stat.go.jp/data/jyutaku/2023/index.html",
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407758",
        "cdTab": "07-2018",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2018,
      2023
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};

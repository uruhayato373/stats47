import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const autolockApartmentRate: MetricConfig = {
  "key": "autolock-apartment-rate",
  "title": "オートロック付共同住宅率",
  "subtitle": "非木造共同住宅のうちオートロック式の割合",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021535",
    "cdCat02": "00",
    "cdCat03": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat01",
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
        "statsDataId": "0003356538",
        "cdTab": "10-2018",
        "cdCat02": "00",
        "cdCat03": "0",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356538"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105142",
        "cdTab": "39",
        "cdCat01": "00005",
        "cdCat02": "00000",
        "cdCat06": "00000",
        "cdCat07": "00001",
        "cdCat08": "00000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "00001"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105142"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009905",
        "cdTab": "39",
        "cdCat01": "00",
        "cdCat05": "00",
        "cdCat06": "00",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "01"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009905"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2008,
      2013,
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
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};

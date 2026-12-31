import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retailSalesAreaByClass: MetricConfig = {
  "key": "retail-sales-area-by-class",
  "title": "小売業売場面積（経済センサス活動調査・小売計）",
  "unit": "m2",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003261",
    "cdTab": "704-2021",
    "cdCat01": "I2",
    "cdCat02": "00",
    "displayName": "小売業売場面積（経済センサス活動調査2021・小売計）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003261",
  },
  "supplementalSources": [
    {
      "years": [
        1991,
        1994,
        1997,
        1999,
        2002,
        2004,
        2007,
        2012,
        2014,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389441",
        "cdTab": "10080",
        "cdCat01": "100",
        "timeScope": "annual",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389441"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1985,
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389828",
        "cdTab": "10080",
        "cdCat01": "100",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      1985,
      1988,
      1991,
      1994,
      1997,
      1999,
      2002,
      2004,
      2007,
      2012,
      2014,
      2016,
      2021
    ]
  },
  "yearFormat": "fiscal",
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
  "isActive": true,
};

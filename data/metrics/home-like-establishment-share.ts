import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeLikeEstablishmentShare: MetricConfig = {
  "key": "home-like-establishment-share",
  "title": "住居と見分けがつきにくい事業所の割合",
  "description": "事業所・企業統計調査で、民営事業所のうち外見上、一般の住居と区別しにくい事業所の割合。",
  "note": "自宅の一室などで営む事業所が含まれる。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041461",
    "cdCat01": "001",
    "cdCat03": "001",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "006"
      ],
      "denominatorCodes": [
        "000"
      ]
    },
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041461"
  },
  "denominator": "none",
  "surveyId": "establishment-enterprise-census-survey",
  "supplementalSources": [
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040743",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040743"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040163",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040163"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1981
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040072",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "000"
          ],
          "numeratorCodes": [
            "005"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040072"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "事業所の形態は2006年の調査が最後だが、その表は e-Stat のデータに年の指定が無く取り込めないため、2001年を最新とする"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1981,
      1986,
      1991,
      2001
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

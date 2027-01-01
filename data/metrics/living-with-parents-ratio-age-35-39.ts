import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const livingWithParentsRatioAge3539: MetricConfig = {
  "key": "living-with-parents-ratio-age-35-39",
  "title": "親と同居している人の割合",
  "subtitle": "35〜39歳",
  "description": "35〜39歳の人のうち、親と同じ世帯で暮らしている人の割合。",
  "note": "同じ世帯で暮らしているかどうかで判定し、同居しているか分からない人は分母から除く。両親の一方とだけ住む場合も含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065947",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "08",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065947"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003450654",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "0",
        "cdCat04": "08",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003450654"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003194600",
        "cdCat01": "000",
        "cdCat03": "0000",
        "cdCat05": "1250",
        "cdCat06": "0000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0010",
            "0020",
            "0030"
          ],
          "denominatorCodes": [
            "0010",
            "0020",
            "0030",
            "0040"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003194600"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067255",
        "cdCat01": "000",
        "cdCat02": "207",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "001",
            "002",
            "003"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067255"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000034229",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "008",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001",
            "044",
            "063"
          ],
          "denominatorCodes": [
            "001",
            "044",
            "063",
            "082"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000034229"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020,
      2025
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cervicalScreeningMunicipalShare: MetricConfig = {
  "key": "cervical-screening-municipal-share",
  "title": "子宮頸がん検診を市区町村の検診で受けた人の割合",
  "description": "国民生活基礎調査で、過去2年間に子宮頸がん検診を受けた20歳以上の人（女性）のうち、市区町村の検診で受けた人の割合。",
  "note": "自分で答える抽出調査の推計値。複数回答。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003442416",
    "cdTab": "3170",
    "cdCat02": "120",
    "cdCat03": "140",
    "cdCat04": "110",
    "cdCat05": "3",
    "cdCat06": "130",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003442416"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003202780",
        "cdTab": "3170",
        "cdCat02": "120",
        "cdCat03": "140",
        "cdCat04": "110",
        "cdCat05": "3",
        "cdCat06": "130",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003202780"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002041083",
        "cdTab": "3170",
        "cdCat02": "120",
        "cdCat03": "140",
        "cdCat04": "110",
        "cdCat05": "3",
        "cdCat06": "130",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00010"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002041083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "e-Stat のデータベースに2022年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2019,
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

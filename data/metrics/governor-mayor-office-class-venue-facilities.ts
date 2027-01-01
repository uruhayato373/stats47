import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governorMayorOfficeClassVenueFacilities: MetricConfig = {
  "key": "governor-mayor-office-class-venue-facilities",
  "title": "知事や市町村長の部局が講座を開いた体育施設などの数",
  "description": "自治体の首長部局が学級・講座を開いた体育施設、青少年施設、女性関係施設などの数。",
  "note": "都道府県と市町村の首長部局が対象。調査の前年度1年間の実績。都道府県と市町村の回答の合計。",
  "unit": "施設",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223175",
    "cdCat01": "00010",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "00000100",
        "00000200"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003223175"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079764",
        "cdCat01": "00010",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "00000100",
            "00000200"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079764"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2010, 2014]},
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "施設/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

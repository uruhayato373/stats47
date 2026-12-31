import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignPopulationIndonesia: MetricConfig = {
  "key": "foreign-population-indonesia",
  "title": "外国人人口",
  "subtitle": "インドネシア",
  "description": "国勢調査で国籍がインドネシアの人の数です。",
  "note": "国籍が分からない人は含みません。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445246",
    "cdCat01": "0",
    "cdCat02": "105",
    "cdCat03": "00",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445246"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038640",
        "cdCat04": "006",
        "cdTab": "020",
        "cdCat01": "00710",
        "cdCat02": "000",
        "cdCat03": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038640"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033895",
        "cdCat04": "005",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "T01",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033895"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003405288",
        "cdCat01": "130",
        "cdTab": "204",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003405288"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2000,
      2005,
      2010,
      2020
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};

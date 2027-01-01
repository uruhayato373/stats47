import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerAverageAgeInformationCommunications: MetricConfig = {
  "key": "worker-average-age-information-communications",
  "title": "情報通信業で働く人の平均年齢",
  "description": "15歳以上の就業者のうち、産業大分類が「情報通信業」の人の平均年齢です。",
  "unit": "歳",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450617",
    "cdTab": "2020_38",
    "cdCat01": "0",
    "cdCat02": "G",
    "cdCat03": "0",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450617"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003450706",
    "cdCat01": "0",
    "cdCat02": "G",
    "cdTab": "2020_38",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450706"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052129",
        "cdTab": "340",
        "cdCat01": "000",
        "cdCat02": "800",
        "cdCat03": "000",
        "cdCat04": "141",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052129"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175083",
        "cdTab": "1",
        "cdCat01": "0000",
        "cdCat02": "1500",
        "cdCat03": "0000",
        "cdCat05": "1420",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033955",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "008",
        "cdCat04": "000",
        "cdCat05": "001",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033955"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175083",
        "cdCat01": "0000",
        "cdCat02": "1500",
        "cdCat03": "0000",
        "cdCat05": "1420",
        "cdTab": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175083"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052129",
        "cdCat01": "000",
        "cdCat02": "800",
        "cdCat03": "000",
        "cdCat04": "141",
        "cdTab": "340",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052129"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};

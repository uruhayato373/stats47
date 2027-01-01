import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const influenzaDeathCount: MetricConfig = {
  "key": "influenza-death-count",
  "title": "インフルエンザによる死亡者数",
  "description": "人口動態調査の死因簡単分類で、死因が「インフルエンザ」に分類された人の数。",
  "note": "亡くなった人の住所がある都道府県で数えた日本人の実数。年齢構成の違いは調整していない。流行の大きさで年ごとの差が大きい。2021年と2022年は死亡が0人の県が多いため載せていない。1995・2005・2010年は、その年の4月から翌年3月までに亡くなった15歳以上の人の数。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411701",
    "cdCat02": "101002017"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404310",
        "cdTab": "20200",
        "cdCat03": "0870",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404310"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003402743",
        "cdTab": "20200",
        "cdCat01": "100",
        "cdCat02": "100",
        "cdCat03": "0870",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003402743"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404510",
        "cdTab": "20200",
        "cdCat03": "0870",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404510"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1995,
      2005,
      2010,
      2017,
      2018,
      2019,
      2020,
      2023,
      2024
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
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};

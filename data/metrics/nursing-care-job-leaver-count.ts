import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nursingCareJobLeaverCount: MetricConfig = {
  "key": "nursing-care-job-leaver-count",
  "title": "介護・看護を理由に仕事を辞めた人数",
  "subtitle": "過去5年の合計",
  "description": "調査前の約5年間に前の仕事を辞めた人 (転職して働いている人と、今は働いていない人)のうち、離職理由が「介護・看護のため」の人の数。",
  "note": "調査年の10月1日現在の就業構造基本調査 (標本調査) の推計値。調査年の5年前の10月以降の離職の合計で、1年間の人数ではない。辞めた当時ではなく、今住んでいる都道府県で数える。",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008546",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat04": "0",
    "cdCat05": "10",
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008546"
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222969",
        "cdTab": "001-2017",
        "cdCat03": "10",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat04": "0",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222969"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086578",
        "cdTab": "001",
        "cdCat01": "010",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086578"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141773",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "515",
        "cdCat04": "013",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141773"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141073",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "515",
        "cdCat05": "011",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141073"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 1000
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004543",
        "cdTab": "001",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "cdCat01": "014",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004543"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1997,
      2002,
      2007,
      2012,
      2017,
      2022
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
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};

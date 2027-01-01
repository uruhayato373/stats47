import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beefBreedingBullInsuredCount: MetricConfig = {
  "key": "beef-breeding-bull-insured-count",
  "title": "共済に入った肉牛の種雄牛の頭数",
  "description": "家畜の病気や死亡に備える共済に、1頭ずつ加入した肉牛の種雄牛の数。",
  "note": "値のある県だけの値。値が無い県は、加入した家畜がいない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003371373",
    "cdTab": "110",
    "cdCat01": "100",
    "cdCat02": "1350",
    "displayName": "家畜共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
  },
  "denominator": "none",
  "surveyId": "livestock-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371373",
        "cdTab": "110",
        "cdCat01": "100",
        "cdCat02": "1350",
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2004,
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "この表に載る加入の合計は2016年度まで"
  }
};

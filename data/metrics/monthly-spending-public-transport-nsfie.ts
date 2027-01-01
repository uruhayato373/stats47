import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const monthlySpendingPublicTransportNsfie: MetricConfig = {
  "key": "monthly-spending-public-transport-nsfie",
  "title": "電車やバスなどの交通費の支出額",
  "subtitle": "二人以上の世帯・1か月の平均",
  "description": "全国家計構造調査で、二人以上の世帯が1か月に鉄道、バス、タクシー、航空などの交通に払った金額（1世帯当たりの平均）。",
  "note": "10月と11月の2か月の平均で、年間の平均ではない。標本調査。家計調査の支出額（県庁所在市の値）とは違い、県全体の二人以上の世帯の平均。1999年以前は当時の集計方法による値で、その後の年とは作り方が少し違う。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040005",
    "cdTab": "01-2024",
    "cdCat01": "1",
    "cdCat02": "0",
    "cdCat03": "21010701",
    "cdCat04": "000",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040005"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424741",
        "cdTab": "01-2019",
        "cdCat01": "1",
        "cdCat02": "0",
        "cdCat03": "21010701",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424741"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110512",
        "cdCat02": "030",
        "cdCat01": "001",
        "cdCat03": "001",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110512"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110956",
        "cdCat02": "030",
        "cdCat01": "001",
        "cdCat03": "001",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110956"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003459753",
        "cdTab": "01-2019",
        "cdCat01": "1",
        "cdCat02": "0",
        "cdCat03": "21010701",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459753"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004000613",
        "cdTab": "01-2019",
        "cdCat01": "1",
        "cdCat02": "0",
        "cdCat03": "21010701",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004000613"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424502",
        "cdTab": "01-2019",
        "cdCat01": "1",
        "cdCat02": "0",
        "cdCat03": "21010701",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424502"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1984
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110206",
        "cdCat02": "031",
        "cdCat01": "1",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110206"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1989
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110279",
        "cdCat01": "00247",
        "cdCat02": "1",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110279"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1984,
      1989,
      1994,
      1999,
      2004,
      2009,
      2014,
      2019,
      2024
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
    "isCalculated": false
  },
  "isActive": true
};

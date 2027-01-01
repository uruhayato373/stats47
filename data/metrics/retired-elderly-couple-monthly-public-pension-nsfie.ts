import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retiredElderlyCoupleMonthlyPublicPensionNsfie: MetricConfig = {
  "key": "retired-elderly-couple-monthly-public-pension-nsfie",
  "title": "高齢夫婦の無職世帯が受け取る年金の月額",
  "subtitle": "65歳以上の夫婦のみの無職世帯・1か月の平均",
  "description": "全国家計構造調査で、夫婦とも65歳以上で二人だけの無職世帯の1か月の公的年金の受取額（1世帯当たりの平均）。",
  "note": "10月と11月の2か月の平均で、年間の平均ではない。標本調査。対象の世帯が県ごとに少なく誤差が大きい。",
  "unit": "円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040030",
    "cdTab": "01-2024",
    "cdCat01": "2",
    "cdCat02": "310103021",
    "cdCat03": "2111",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040030"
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
        "statsDataId": "0003424743",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "310103021",
        "cdCat03": "2111",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424743"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004000615",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "310103021",
        "cdCat03": "2111",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004000615"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003459768",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "310103021",
        "cdCat03": "2111",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459768"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424488",
        "cdTab": "01-2019",
        "cdCat01": "2",
        "cdCat02": "310103021",
        "cdCat03": "2111",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424488"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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

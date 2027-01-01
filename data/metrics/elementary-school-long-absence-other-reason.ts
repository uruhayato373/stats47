import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolLongAbsenceOtherReason: MetricConfig = {
  "key": "elementary-school-long-absence-other-reason",
  "title": "病気や不登校以外の理由で長く休んだ小学生の数",
  "description": "小学校で年度間に30日以上欠席した児童のうち、理由が病気・経済的理由・不登校のどれでもない「その他」の児童の数。",
  "note": "家庭の事情や、理由が複数で主な理由を1つに決められない場合などを含む。調査の前の年度の値。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003141736",
    "cdCat01": "0000000050",
    "cdCat02": "00000",
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003141736"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103488",
        "cdCat01": "0000000050",
        "cdCat02": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103488"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065492",
        "cdCat01": "0000000050",
        "cdCat02": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065492"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046048",
        "cdCat01": "0000000050",
        "cdCat02": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046048"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061524",
        "cdCat01": "0000000050",
        "cdCat02": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061524"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018015",
        "cdCat01": "050",
        "cdCat02": "010",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018015"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020771",
        "cdCat01": "050",
        "cdCat02": "010",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020771"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065492",
        "cdTab": "0000000270",
        "cdCat01": "0000000050",
        "cdCat02": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065492"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013259",
        "cdCat01": "00000",
        "cdCat02": "0000000050",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013259"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2015
  },
  "yearFormat": "fiscal",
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
  "isActive": true
};

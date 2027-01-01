import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolRunningExpenditurePerStudent: MetricConfig = {
  "key": "junior-high-school-running-expenditure-per-student",
  "title": "公立中学校の生徒1人当たりの運営費（人件費や教育活動費）",
  "description": "学校教育費のうち、人件費・教育活動費・管理費などの消費的支出を在学者数で割った額。",
  "note": "金額は調査の前の会計年度の支出。建物の建設費と借金の返済は含まない。",
  "unit": "円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363436",
    "cdCat02": "00000400",
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363436"
  },
  "denominator": "none",
  "surveyId": "local-education-expense-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363448",
        "cdCat02": "00000400",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363448"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363460",
        "cdCat02": "00000400",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363460"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102532",
        "cdTab": "00000400",
        "cdCat01": "00000200",
        "cdCat03": "00000400",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102532"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107497",
        "cdTab": "00000400",
        "cdCat01": "00000200",
        "cdCat03": "00000400",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107497"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003130736",
        "cdTab": "00000400",
        "cdCat01": "00000200",
        "cdCat03": "00000400",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130736"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003087052",
        "cdCat03": "00000400",
        "cdTab": "00000400",
        "cdCat01": "00000200",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003087052"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2016
  },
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
    "isCalculated": false
  },
  "isActive": true
};

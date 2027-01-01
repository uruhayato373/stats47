import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const boardSocialEducationActivitiesExpenditurePerCapita: MetricConfig = {
  "key": "board-social-education-activities-expenditure-per-capita",
  "title": "人口1人当たりの教育委員会の社会教育活動費",
  "description": "教育委員会が行う講座などの社会教育活動に使った地方教育費（都道府県と市町村の合計）を人口で割った額。",
  "note": "金額は調査の前の会計年度の支出。施設の建設費を含むため、大きな工事があった年は高くなる。",
  "unit": "円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363435",
    "cdCat02": "00002300",
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363435"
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
        "statsDataId": "0003363447",
        "cdCat02": "00002300",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363447"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363459",
        "cdCat02": "00002300",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003363459"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107513",
        "cdTab": "00000400",
        "cdCat01": "00000010",
        "cdCat03": "00002300",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107513"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102502",
        "cdTab": "00000400",
        "cdCat01": "00000010",
        "cdCat03": "00002300",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102502"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003130678",
        "cdTab": "00000400",
        "cdCat01": "00000010",
        "cdCat03": "00002300",
        "displayName": "地方教育費調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130678"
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
        "cdCat03": "00002300",
        "cdTab": "00000400",
        "cdCat01": "00000100",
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

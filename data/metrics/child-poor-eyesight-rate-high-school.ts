import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childPoorEyesightRateHighSchool: MetricConfig = {
  "key": "child-poor-eyesight-rate-high-school",
  "title": "裸眼視力1.0未満の子どもの割合",
  "subtitle": "高校生",
  "description": "健康診断を受けた高校生のうち、裸眼視力が1.0に満たない人の割合（男女計）。",
  "note": "抽出した学校の健康診断から求めた標本調査の値で、県ごとの小さな差は誤差のことがある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003146847",
    "cdCat01": "10",
    "cdCat02": "105",
    "cdCat03": "10",
    "displayName": "学校保健統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003146847"
  },
  "denominator": "none",
  "surveyId": "school-health-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107745",
        "cdCat01": "10",
        "cdCat02": "105",
        "cdCat03": "10",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107745"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003069083",
        "cdCat01": "10",
        "cdCat02": "105",
        "cdCat03": "10",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003069083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003146847",
        "cdTab": "0000050",
        "cdCat01": "10",
        "cdCat02": "105",
        "cdCat03": "10",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003146847"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017235",
        "cdCat01": "10",
        "cdCat02": "105",
        "cdCat03": "10",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017235"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003039924",
        "cdCat02": "105",
        "cdCat03": "10",
        "cdTab": "0000050",
        "cdCat01": "10",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003039924"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003039922",
        "cdCat02": "105",
        "cdCat03": "10",
        "cdTab": "0000050",
        "cdCat01": "10",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003039922"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2008,
      2009,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

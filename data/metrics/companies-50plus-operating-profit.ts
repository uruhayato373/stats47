import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companies50plusOperatingProfit: MetricConfig = {
  "key": "companies-50plus-operating-profit",
  "title": "従業者50人以上の企業の営業利益",
  "subtitle": "本社がある県で数える",
  "description": "その県に本社がある従業者50人以上の企業の1年間の営業利益の合計。",
  "note": "従業者50人以上かつ資本金3,000万円以上で、製造業・卸売業・小売業・電気・ガス業・飲食サービス業などを営む会社だけの数字。会社の本社がある県で数える。",
  "unit": "億円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004062632",
    "cdCat01": "01160150",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name",
      "yearOffset": -1,
      "rowGroup": "総合計_総合計"
    },
    "displayName": "経済産業省企業活動基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004062632",
    "valueScale": 0.01
  },
  "denominator": "none",
  "surveyId": "basic-survey-business-activities",
  "supplementalSources": [
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003239550",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003239550"
      },
      "years": [
        2008
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003059056",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003059056"
      },
      "years": [
        2009
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003340775",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003340775"
      },
      "years": [
        2010
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003327338",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003327338"
      },
      "years": [
        2011
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003251718",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003251718"
      },
      "years": [
        2012
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003240116",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003240116"
      },
      "years": [
        2013
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003178944",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003178944"
      },
      "years": [
        2014
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003454832",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003454832"
      },
      "years": [
        2015
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003238722",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238722"
      },
      "years": [
        2016
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003350827",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003350827"
      },
      "years": [
        2017
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003445667",
        "cdCat01": "0015000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445667"
      },
      "years": [
        2018
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003458234",
        "cdCat01": "01160150",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計_総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003458234"
      },
      "years": [
        2019
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003459125",
        "cdCat01": "01160150",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計_総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459125"
      },
      "years": [
        2020
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004018991",
        "cdCat01": "01160150",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計_総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004018991"
      },
      "years": [
        2021
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004019556",
        "cdCat01": "01160150",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計_総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019556"
      },
      "years": [
        2022
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004029520",
        "cdCat01": "01160150",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1,
          "rowGroup": "総合計_総合計"
        },
        "displayName": "経済産業省企業活動基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004029520"
      },
      "years": [
        2023
      ],
      "valueScale": 0.01,
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2024
  },
  "yearFormat": "fiscal",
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

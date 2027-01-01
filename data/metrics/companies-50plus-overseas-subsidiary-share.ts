import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companies50plusOverseasSubsidiaryShare: MetricConfig = {
  "key": "companies-50plus-overseas-subsidiary-share",
  "title": "従業者50人以上の企業の子会社のうち海外の割合",
  "subtitle": "関連会社を含む",
  "description": "その県に本社がある従業者50人以上の企業の子会社・関連会社のうち、海外にある会社の割合。",
  "note": "従業者50人以上かつ資本金3,000万円以上で、製造業・卸売業・小売業・電気・ガス業・飲食サービス業などを営む会社だけの数字。会社の本社がある県で数える。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004062632",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "01160210"
      ],
      "denominatorCodes": [
        "01160190"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name",
      "yearOffset": -1,
      "rowGroup": "総合計_総合計"
    },
    "displayName": "経済産業省企業活動基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004062632"
  },
  "denominator": "none",
  "surveyId": "basic-survey-business-activities",
  "supplementalSources": [
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003239550",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003059056",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003340775",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003327338",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003251718",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003240116",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003178944",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003454832",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003238722",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003350827",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003445667",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021000"
          ],
          "denominatorCodes": [
            "0019000"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003458234",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "01160210"
          ],
          "denominatorCodes": [
            "01160190"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0003459125",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "01160210"
          ],
          "denominatorCodes": [
            "01160190"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004018991",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "01160210"
          ],
          "denominatorCodes": [
            "01160190"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004019556",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "01160210"
          ],
          "denominatorCodes": [
            "01160190"
          ]
        },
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
      "reason": "今の表に無い過去の回を、同じ項目を同じ単位で載せた回ごとの表から補う (値のつながりを確認)"
    },
    {
      "source": {
        "kind": "estat",
        "statsDataId": "0004029520",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "01160210"
          ],
          "denominatorCodes": [
            "01160190"
          ]
        },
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

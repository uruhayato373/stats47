import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const acuteUpperRespiratoryInfectionAverageLengthOfStay: MetricConfig = {
  "key": "acute-upper-respiratory-infection-average-length-of-stay",
  "title": "急性上気道感染症の平均在院日数",
  "description": "急性上気道感染症で入院し退院した患者の平均在院日数。",
  "note": "退院患者の住所がある都道府県で集計した値で、病院と一般診療所の合計。9月に退院した患者の抽出調査のため、県の値は振れが大きく、小さな順位の差に意味は無い。調査の年ごとに県の順位が大きく入れ替わる項目。",
  "unit": "日",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026126",
    "cdTab": "42",
    "cdCat01": "30",
    "cdCat02": "1",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026126"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027941",
        "cdTab": "42",
        "cdCat03": "30",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003027941"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313561",
        "cdTab": "42",
        "cdCat01": "30",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313561"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002570",
        "cdTab": "42",
        "cdCat01": "30",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002570"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003070668",
        "cdTab": "42",
        "cdCat03": "30",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003070668"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003128698",
        "cdTab": "42",
        "cdCat01": "30",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003128698"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "patient-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2014,
      2017,
      2020,
      2023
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

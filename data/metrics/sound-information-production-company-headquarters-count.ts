import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soundInformationProductionCompanyHeadquartersCount: MetricConfig = {
  "key": "sound-information-production-company-headquarters-count",
  "title": "音声情報制作業の本社企業数",
  "description": "レコードやラジオ番組などの音声を作る企業のうち、本社がある企業の数。",
  "note": "本社の所在地の県で数えた値。",
  "unit": "社",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003174680",
    "cdTab": "100",
    "cdCat01": "200",
    "displayName": "情報通信業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
  },
  "denominator": "none",
  "surveyId": "information-communications-industry-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174680",
        "cdTab": "100",
        "cdCat01": "200",
        "displayName": "情報通信業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174680",
        "cdTab": "100",
        "cdCat01": "200",
        "displayName": "情報通信業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174680",
        "cdTab": "100",
        "cdCat01": "200",
        "displayName": "情報通信業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174680",
        "cdTab": "100",
        "cdCat01": "200",
        "displayName": "情報通信業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174680",
        "cdTab": "100",
        "cdCat01": "200",
        "displayName": "情報通信業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174680",
        "cdTab": "100",
        "cdCat01": "200",
        "displayName": "情報通信業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174680",
        "cdTab": "100",
        "cdCat01": "200",
        "displayName": "情報通信業基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017
    ]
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

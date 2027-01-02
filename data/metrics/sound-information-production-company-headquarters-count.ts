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
      "years": [2018, 2019, 2020, 2021],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "総務省「情報通信業基本調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200357",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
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
    "from": 2010,
    "to": 2021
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

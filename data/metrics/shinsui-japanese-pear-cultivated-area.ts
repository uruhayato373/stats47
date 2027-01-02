import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const shinsuiJapanesePearCultivatedArea: MetricConfig = {
  "key": "shinsui-japanese-pear-cultivated-area",
  "title": "新水(日本なし)の栽培面積",
  "description": "日本なしの品種「新水」を育てている畑の面積。",
  "note": "栽培面積のうち、この品種を育てている面積。値が無い県は、栽培が無いか少なくて公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003404875",
    "cdTab": "110",
    "cdCat01": "210",
    "displayName": "特産果樹生産動態等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
  },
  "denominator": "none",
  "surveyId": "special-fruit-production-survey",
  "supplementalSources": [
    {
      "years": [2018, 2019, 2020, 2021, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「特産果樹生産動態等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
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
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404875",
        "cdTab": "110",
        "cdCat01": "210",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003400283",
        "cdTab": "110",
        "cdCat01": "150",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003400283"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2023]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmedShellfishOutputValue: MetricConfig = {
  "key": "farmed-shellfish-output-value",
  "title": "貝類の養殖の産出額",
  "description": "ほたてがいやかきなどの海面養殖の産出額。",
  "note": "海で養殖した水産物の産出額。海のない県は含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001781905",
    "cdCat02": "012",
    "displayName": "漁業産出額",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001781905"
  },
  "denominator": "none",
  "surveyId": "fishery-output-statistics",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdTab": "10",
        "cdCat01": "0120",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218315",
        "cdCat01": "012",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218315"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003270467",
        "cdCat01": "012",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003270467"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdCat01": "0120",
        "cdTab": "10",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002001226",
        "cdCat02": "1012",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002001226"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001886487",
        "cdCat02": "012",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001886487"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001876614",
        "cdCat02": "012",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001876614"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "e-Stat のデータベースに2020年より後の養殖の品目別の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2003, 2004, 2005, 2006, 2007, 2008, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020]},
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gerberaCutFlowerArea: MetricConfig = {
  "key": "gerbera-cut-flower-area",
  "title": "ガーベラ(切り花)の作付面積",
  "description": "作物統計調査の花きの調査で調べたガーベラ(切り花)の作付面積。",
  "note": "主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "a",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313730",
    "areaRemap": "single-prefecture-region",
    "cdCat01": "110",
    "cdCat02": "230",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313730"
  },
  "supplementalSources": [
    {
      "years": [2003, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017],
      "source": {
        "kind": "estat",
        "statsDataId": "0001896096",
        "cdCat02": "001",
        "cdCat03": "002",
        "cdCat04": "013",
        "areaTables": "cut-flowers",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001896096"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [1990, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001],
      "source": {
        "kind": "estat",
        "statsDataId": "0001896096",
        "cdCat02": "001",
        "cdCat03": "002",
        "cdCat04": "013",
        "areaTables": "cut-flowers",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001896096"
      },
      "valueScale": 100,
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313730",
        "cdCat01": "110",
        "cdCat02": "230",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313730"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313722",
        "cdCat01": "100",
        "cdCat02": "110",
        "cdCat03": "230",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313722"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 100
    }
  ],
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017]},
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gerberaCutFlowerGrowerCount: MetricConfig = {
  "key": "gerbera-cut-flower-grower-count",
  "title": "ガーベラ(切り花)を栽培する農家の数",
  "description": "作物統計調査の花きの調査で調べた、ガーベラ(切り花)を栽培した農家の数。",
  "note": "1戸が複数の品目を作る場合は、それぞれの品目に数える。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313730",
    "areaRemap": "single-prefecture-region",
    "cdCat01": "100",
    "cdCat02": "230",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313730"
  },
  "supplementalSources": [
    {
      "years": [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998],
      "source": {
        "kind": "estat",
        "statsDataId": "0001896096",
        "cdCat02": "001",
        "cdCat03": "001",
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
      "years": [1999],
      "source": {
        "kind": "estat",
        "statsDataId": "0001896096",
        "cdCat02": "001",
        "cdCat03": "001",
        "cdCat04": "013",
        "areaTables": "cut-flowers",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001896096"
      },
      "valueScale": 10,
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000,
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313722",
        "cdCat01": "100",
        "cdCat02": "100",
        "cdCat03": "230",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313722"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 10
    }
  ],
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat のデータベースに2006年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006]},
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pottedFlowerArea: MetricConfig = {
  "key": "potted-flower-area",
  "title": "鉢植えの花・植物(鉢もの)の収穫面積",
  "description": "作物統計調査の花きの調査で調べた鉢植えの花・植物(鉢もの)の収穫面積。",
  "note": "鉢ものは、出荷した鉢を育てた面積。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "a",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002114879",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002114879"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422196",
        "cdCat01": "100",
        "cdCat02": "280",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422196"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2007, 2008],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313727",
        "cdCat01": "120",
        "cdCat02": "430",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313727"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2002, 2003, 2004, 2005, 2006],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313732",
        "cdCat01": "120",
        "cdCat02": "430",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313732"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003214424",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003214424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [1990, 1991, 1992, 1993, 1994, 1997, 1999, 2000, 2001, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2017],
      "source": {
        "kind": "estat",
        "statsDataId": "0001896230",
        "cdCat02": "001",
        "cdCat03": "002",
        "cdCat04": "001",
        "areaTables": "potted-flowers",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001896230"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)。1979年以前は値が後の年の100分の1で単位が合わないので入れない",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1977,
        1978,
        1979
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313724",
        "cdCat01": "100",
        "cdCat02": "120",
        "cdCat03": "430",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313724"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 100
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1977, 1978, 1979, 1990, 1991, 1992, 1993, 1994, 1997, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2019, 2022]},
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const firstFlushTeaFreshLeafHarvestVolume: MetricConfig = {
  "key": "first-flush-tea-fresh-leaf-harvest-volume",
  "title": "一番茶の生葉の収穫量",
  "description": "作物統計調査で調べた一番茶の生葉の収穫量。",
  "note": "「一番茶」はその年の最初に摘む茶。茶の調査は主な産地を中心に行う年があり、全国をそろえた年の値を使う。値が無い県は、該当が無いか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001920532",
    "cdCat02": "008",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001920532"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [2005, 2006, 2007, 2008, 2010],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003130979",
        "cdCat01": "006",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003130979"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003050354",
        "cdCat01": "006",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003050354"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003318227",
        "cdCat01": "440",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003318227"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2004, 2005, 2006, 2007, 2008, 2009, 2010, 2014, 2020]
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

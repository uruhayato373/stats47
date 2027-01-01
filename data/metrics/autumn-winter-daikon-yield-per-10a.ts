import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const autumnWinterDaikonYieldPer10a: MetricConfig = {
  "key": "autumn-winter-daikon-yield-per-10a",
  "title": "秋冬だいこんの10a当たり収量",
  "description": "作物統計調査で調べた、秋冬だいこんの作付面積10a(1000平方メートル)当たりの収穫量。",
  "note": "「秋冬だいこん」は作物統計調査が時期で分けた区分。面積が小さい県は年による振れが大きい。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002116326",
    "cdCat02": "1029",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002116326"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {"years": [2019], "source": {"kind": "estat", "statsDataId": "0003423835", "cdCat01": "002", "cdCat02": "0130", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003423835"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004045947", "cdCat02": "1029", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004045947"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002122482", "cdCat02": "1029", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002122482"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002006942", "cdCat02": "1029", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002006942"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2020], "source": {"kind": "estat", "statsDataId": "0001922166", "cdCat02": "002", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001922166"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001799306", "cdCat02": "002", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001799306"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003289851", "cdCat01": "002", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003289851"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003078934",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003078934"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067556",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067556"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048491",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048491"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003006923",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003006923"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001098",
        "cdCat01": "02",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001098"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003,
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003316718",
        "cdCat01": "130",
        "cdCat02": "0140",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003316718"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017644",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017644"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003011929",
        "cdCat01": "02",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003011929"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003092948",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003092948"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103615",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103615"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003127338",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003127338"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003171601",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003171601"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216476",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216476"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]},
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

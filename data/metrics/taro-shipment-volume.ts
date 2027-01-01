import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const taroShipmentVolume: MetricConfig = {
  "key": "taro-shipment-volume",
  "title": "さといもの出荷量",
  "description": "作物統計調査で調べたさといもの出荷量。収穫した量のうち、市場などへ出荷した分。",
  "note": "自家消費した分などは含まない。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002116332",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002116332"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002017433",
    "cdCat02": "1030",
    "areaTables": "vegetables-municipal-2021",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017433"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {"years": [2019], "source": {"kind": "estat", "statsDataId": "0003423835", "cdCat01": "004", "cdCat02": "0240", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003423835"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002006948", "cdCat02": "1004", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002006948"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2020], "source": {"kind": "estat", "statsDataId": "0001922177", "cdCat02": "004", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001922177"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001800155", "cdCat02": "004", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001800155"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003289862", "cdCat01": "004", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003289862"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004045953", "cdCat02": "1004", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004045953"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0004026360", "cdCat02": "1004", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004026360"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216558",
        "cdCat01": "13630",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216558"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103657",
        "cdCat01": "13630",
        "cdCat02": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103657"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093029",
        "cdCat01": "13630",
        "cdCat02": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093029"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079035",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079035"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067567",
        "cdCat01": "004",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067567"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048572",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048572"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003007006",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003007006"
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
        "statsDataId": "0003316719",
        "cdTab": "0130",
        "cdCat01": "170",
        "cdCat02": "0250",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003316719"
      },
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001117",
        "cdCat01": "04",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001117"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003171662",
        "cdCat01": "13630",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003171662"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018580",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018580"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012080",
        "cdCat01": "01",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012080"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001931315",
        "cdTab": "04",
        "cdCat01": "190",
        "areaTables": "vegetables-root-municipal-2020",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001931315"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003425044",
        "cdTab": "04",
        "cdCat01": "190",
        "areaTables": "vegetables-root-municipal-2019",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003425044"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001803731",
        "cdCat01": "003",
        "cdCat02": "010",
        "areaTables": "vegetables-root-municipal-2018",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001803731"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003289052",
        "cdCat01": "003",
        "cdCat02": "010",
        "areaTables": "vegetables-root-municipal-2017",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003289052"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003127437",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003127437"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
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

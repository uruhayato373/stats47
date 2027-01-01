import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onionHarvestVolume: MetricConfig = {
  "key": "onion-harvest-volume",
  "title": "たまねぎの収穫量",
  "description": "1年間に収穫されたたまねぎの重さ。",
  "note": "農林水産省「作物統計調査」の野菜の値。47都道府県すべてを調べる年は限られる。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002116350",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002116350"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002017433",
    "cdCat02": "1071",
    "areaTables": "vegetables-municipal-2021",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017433"
  },
  "supplementalSources": [
    {"years": [2019], "source": {"kind": "estat", "statsDataId": "0003423835", "cdCat01": "003", "cdCat02": "0610", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003423835"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002006966", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002006966"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2020], "source": {"kind": "estat", "statsDataId": "0001922214", "cdCat02": "003", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001922214"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001799353", "cdCat02": "003", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001799353"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003289899", "cdCat01": "003", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003289899"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)", "entities": ["prefecture"]},
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004045971", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004045971"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002122526", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002122526"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2015], "source": {"kind": "estat", "statsDataId": "0003171613", "cdCat01": "003", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003171613"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2014], "source": {"kind": "estat", "statsDataId": "0003127350", "cdCat01": "003", "areaAxis": {"axis": "area", "scheme": "name"}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003127350"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216524",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216524"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103667",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103667"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003092960",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003092960"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079026",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079026"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067604",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067604"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048538",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048538"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003006970",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003006970"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001142",
        "cdCat01": "03",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001142"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018544",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018544"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003011976",
        "cdCat01": "03",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003011976"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001931363",
        "cdTab": "03",
        "cdCat01": "230",
        "areaTables": "vegetables-leafy-municipal-2020",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001931363"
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
        "statsDataId": "0003425092",
        "cdTab": "03",
        "cdCat01": "230",
        "areaTables": "vegetables-leafy-municipal-2019",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003425092"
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
        "statsDataId": "0001803779",
        "cdCat01": "002",
        "cdCat02": "014",
        "areaTables": "vegetables-leafy-municipal-2018",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001803779"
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
        "statsDataId": "0003289102",
        "cdCat01": "002",
        "cdCat02": "014",
        "areaTables": "vegetables-leafy-municipal-2017",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003289102"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2003,
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003316718",
        "cdCat01": "140",
        "cdCat02": "0660",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003316718"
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
    "domain": { "mode": "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "crop-statistics",
  "isActive": true,
};

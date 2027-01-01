import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mandarinOrangeHarvestVolume: MetricConfig = {
  "key": "mandarin-orange-harvest-volume",
  "title": "みかんの収穫量",
  "description": "1年間に収穫されたみかんの重さ。",
  "note": "農林水産省「作物統計調査」の果樹の値。温州みかんの値で、その他のかんきつ類は含まない。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。2020年産では、収穫がない北海道・青森・岩手・宮城・秋田・山形・鳥取と、調査対象が少なく公表されない長野・滋賀は、順位に含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931826",
    "cdCat02": "003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931826"
  },
  "supplementalSources": [
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004046674", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "滋賀県", "京都府", "兵庫県", "奈良県", "鳥取県", "島根県", "岡山県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004046674"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002119809", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "滋賀県", "京都府", "兵庫県", "奈良県", "鳥取県", "島根県", "岡山県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002119809"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002117433", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "滋賀県", "京都府", "兵庫県", "奈良県", "鳥取県", "島根県", "岡山県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002117433"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002018847", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "滋賀県", "京都府", "兵庫県", "奈良県", "鳥取県", "島根県", "岡山県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002018847"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001791196", "cdCat02": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001791196"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003287606", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003287606"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2016], "source": {"kind": "estat", "statsDataId": "0003216105", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003216105"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2015], "source": {"kind": "estat", "statsDataId": "0003169640", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003169640"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2013], "source": {"kind": "estat", "statsDataId": "0003103325", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003103325"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2012], "source": {"kind": "estat", "statsDataId": "0003093257", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003093257"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2011], "source": {"kind": "estat", "statsDataId": "0003078202", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003078202"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2010], "source": {"kind": "estat", "statsDataId": "0003073027", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003073027"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2008], "source": {"kind": "estat", "statsDataId": "0003023153", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003023153"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2007], "source": {"kind": "estat", "statsDataId": "0003021970", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021970"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2006], "source": {"kind": "estat", "statsDataId": "0003022152", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022152"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2005], "source": {"kind": "estat", "statsDataId": "0003022344", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022344"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003125983",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003125983"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048617",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048617"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2003, 2004],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313861",
        "cdCat01": "140",
        "cdCat02": "0110",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313861"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2020, 2021, 2022, 2023, 2024]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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

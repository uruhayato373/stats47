import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const umeYieldPer10a: MetricConfig = {
  "key": "ume-yield-per-10a",
  "title": "梅の10a当たり収量",
  "description": "作物統計調査で調べた、梅の結果樹面積10a(1000平方メートル)当たりの収穫量。",
  "note": "面積が小さい県は年による振れが大きい。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931843",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931843"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004046687", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "岩手県", "秋田県", "山形県", "東京都", "新潟県", "富山県", "石川県", "岐阜県", "滋賀県", "京都府", "大阪府", "兵庫県", "鳥取県", "島根県", "岡山県", "山口県", "香川県", "愛媛県", "高知県", "佐賀県", "長崎県", "熊本県", "宮崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004046687"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002119826", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "岩手県", "秋田県", "山形県", "東京都", "新潟県", "富山県", "石川県", "岐阜県", "滋賀県", "京都府", "大阪府", "兵庫県", "鳥取県", "島根県", "岡山県", "山口県", "香川県", "愛媛県", "高知県", "佐賀県", "長崎県", "熊本県", "宮崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002119826"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002117470", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "岩手県", "秋田県", "山形県", "東京都", "新潟県", "富山県", "石川県", "岐阜県", "滋賀県", "京都府", "大阪府", "兵庫県", "鳥取県", "島根県", "岡山県", "山口県", "香川県", "愛媛県", "高知県", "佐賀県", "長崎県", "熊本県", "宮崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002117470"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002018864", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "岩手県", "秋田県", "山形県", "東京都", "新潟県", "富山県", "石川県", "岐阜県", "滋賀県", "京都府", "大阪府", "兵庫県", "鳥取県", "島根県", "岡山県", "山口県", "香川県", "愛媛県", "高知県", "佐賀県", "長崎県", "熊本県", "宮崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002018864"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001791213", "cdCat02": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001791213"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003287623", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003287623"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2016], "source": {"kind": "estat", "statsDataId": "0003216122", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003216122"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2015], "source": {"kind": "estat", "statsDataId": "0003169625", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003169625"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2013], "source": {"kind": "estat", "statsDataId": "0003103316", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003103316"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2012], "source": {"kind": "estat", "statsDataId": "0003093297", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003093297"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2011], "source": {"kind": "estat", "statsDataId": "0003078224", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003078224"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2010], "source": {"kind": "estat", "statsDataId": "0003072996", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003072996"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2008], "source": {"kind": "estat", "statsDataId": "0003021848", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021848"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2007], "source": {"kind": "estat", "statsDataId": "0003021987", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021987"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2006], "source": {"kind": "estat", "statsDataId": "0003022197", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022197"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2005], "source": {"kind": "estat", "statsDataId": "0003022392", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022392"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124936",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124936"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048634",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048634"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2003, 2004],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313861",
        "cdCat01": "130",
        "cdCat02": "0820",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313861"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2020, 2021, 2022, 2023, 2024]},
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

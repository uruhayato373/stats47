import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const chestnutYieldPer10a: MetricConfig = {
  "key": "chestnut-yield-per-10a",
  "title": "栗の10a当たり収量",
  "description": "作物統計調査で調べた、栗の結果樹面積10a(1000平方メートル)当たりの収穫量。",
  "note": "面積が小さい県は年による振れが大きい。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931845",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931845"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004046689", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "群馬県", "新潟県", "富山県", "福井県", "山梨県", "愛知県", "三重県", "滋賀県", "奈良県", "和歌山県", "鳥取県", "徳島県", "高知県", "福岡県", "佐賀県", "長崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004046689"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002119828", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "群馬県", "新潟県", "富山県", "福井県", "山梨県", "愛知県", "三重県", "滋賀県", "奈良県", "和歌山県", "鳥取県", "徳島県", "高知県", "福岡県", "佐賀県", "長崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002119828"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002117472", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "群馬県", "新潟県", "富山県", "福井県", "山梨県", "愛知県", "三重県", "滋賀県", "奈良県", "和歌山県", "鳥取県", "徳島県", "高知県", "福岡県", "佐賀県", "長崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002117472"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002018866", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "群馬県", "新潟県", "富山県", "福井県", "山梨県", "愛知県", "三重県", "滋賀県", "奈良県", "和歌山県", "鳥取県", "徳島県", "高知県", "福岡県", "佐賀県", "長崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002018866"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001791215", "cdCat02": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001791215"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003287625", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003287625"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2016], "source": {"kind": "estat", "statsDataId": "0003216124", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003216124"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2015], "source": {"kind": "estat", "statsDataId": "0003169606", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003169606"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2013], "source": {"kind": "estat", "statsDataId": "0003103278", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003103278"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2012], "source": {"kind": "estat", "statsDataId": "0003093323", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003093323"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2011], "source": {"kind": "estat", "statsDataId": "0003078259", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003078259"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2010], "source": {"kind": "estat", "statsDataId": "0003073013", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003073013"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2008], "source": {"kind": "estat", "statsDataId": "0003021850", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021850"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2007], "source": {"kind": "estat", "statsDataId": "0003021989", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021989"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2006], "source": {"kind": "estat", "statsDataId": "0003022208", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022208"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2005], "source": {"kind": "estat", "statsDataId": "0003022405", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022405"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124956",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124956"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048636",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048636"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2003, 2004],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313861",
        "cdCat01": "130",
        "cdCat02": "0870",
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

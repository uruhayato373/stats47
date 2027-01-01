import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const grapeYieldPer10a: MetricConfig = {
  "key": "grape-yield-per-10a",
  "title": "ぶどうの10a当たり収量",
  "description": "作物統計調査で調べた、ぶどうの結果樹面積10a(1000平方メートル)当たりの収穫量。",
  "note": "面積が小さい県は年による振れが大きい。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931844",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931844"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004046688", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["宮城県", "茨城県", "栃木県", "群馬県", "千葉県", "東京都", "神奈川県", "富山県", "岐阜県", "静岡県", "三重県", "京都府", "奈良県", "和歌山県", "山口県", "徳島県", "高知県", "佐賀県", "長崎県", "熊本県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004046688"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002119827", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["宮城県", "茨城県", "栃木県", "群馬県", "千葉県", "東京都", "神奈川県", "富山県", "岐阜県", "静岡県", "三重県", "京都府", "奈良県", "和歌山県", "山口県", "徳島県", "高知県", "佐賀県", "長崎県", "熊本県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002119827"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002117471", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["宮城県", "茨城県", "栃木県", "群馬県", "千葉県", "東京都", "神奈川県", "富山県", "岐阜県", "静岡県", "三重県", "京都府", "奈良県", "和歌山県", "山口県", "徳島県", "高知県", "佐賀県", "長崎県", "熊本県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002117471"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002018865", "cdCat02": "1002", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["宮城県", "茨城県", "栃木県", "群馬県", "千葉県", "東京都", "神奈川県", "富山県", "福井県", "岐阜県", "静岡県", "三重県", "京都府", "奈良県", "和歌山県", "山口県", "徳島県", "高知県", "佐賀県", "長崎県", "熊本県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002018865"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001791214", "cdCat02": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001791214"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003287624", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003287624"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2016], "source": {"kind": "estat", "statsDataId": "0003216123", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003216123"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2015], "source": {"kind": "estat", "statsDataId": "0003169588", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003169588"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2013], "source": {"kind": "estat", "statsDataId": "0003103299", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003103299"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2012], "source": {"kind": "estat", "statsDataId": "0003093305", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003093305"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2011], "source": {"kind": "estat", "statsDataId": "0003078206", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003078206"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2010], "source": {"kind": "estat", "statsDataId": "0003073045", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003073045"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2008], "source": {"kind": "estat", "statsDataId": "0003021849", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021849"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2007], "source": {"kind": "estat", "statsDataId": "0003021988", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021988"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2006], "source": {"kind": "estat", "statsDataId": "0003022201", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022201"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2005], "source": {"kind": "estat", "statsDataId": "0003022396", "cdCat01": "002", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022396"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124920",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048635",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048635"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2003, 2004],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313861",
        "cdCat01": "130",
        "cdCat02": "0880",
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

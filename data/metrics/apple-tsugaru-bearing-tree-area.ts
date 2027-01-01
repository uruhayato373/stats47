import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const appleTsugaruBearingTreeArea: MetricConfig = {
  "key": "apple-tsugaru-bearing-tree-area",
  "title": "つがる(りんご)の結果樹面積",
  "description": "作物統計調査の果樹の調査で、実をならせる樹齢に達したつがる(りんご)の樹が植わっている面積(結果樹面積)。",
  "note": "苗木など、まだ実をならせない若い樹の面積は含まない。品種別の値は調べた年が限られる。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003048624",
    "cdCat01": "001",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003048624"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002119816", "cdCat02": "1001", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["茨城県", "栃木県", "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "福井県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002119816"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002117440", "cdCat02": "1001", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["茨城県", "栃木県", "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "福井県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002117440"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002018854", "cdCat02": "1001", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["茨城県", "栃木県", "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "福井県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002018854"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001791203", "cdCat02": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001791203"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003287613", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003287613"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2016], "source": {"kind": "estat", "statsDataId": "0003216112", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003216112"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2015], "source": {"kind": "estat", "statsDataId": "0003169603", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003169603"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2013], "source": {"kind": "estat", "statsDataId": "0003103275", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003103275"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2012], "source": {"kind": "estat", "statsDataId": "0003093240", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003093240"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2011], "source": {"kind": "estat", "statsDataId": "0003078256", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003078256"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2010], "source": {"kind": "estat", "statsDataId": "0003073010", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003073010"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2008], "source": {"kind": "estat", "statsDataId": "0003021838", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021838"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2007], "source": {"kind": "estat", "statsDataId": "0003021976", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021976"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2006], "source": {"kind": "estat", "statsDataId": "0003022162", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022162"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2005], "source": {"kind": "estat", "statsDataId": "0003022354", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022354"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313861",
        "cdCat01": "100",
        "cdCat02": "0350",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313861"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124953",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124953"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001931833",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001931833"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "e-Stat のデータベースに2020年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2020, 2021, 2022, 2023]},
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

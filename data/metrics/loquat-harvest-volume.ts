import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const loquatHarvestVolume: MetricConfig = {
  "key": "loquat-harvest-volume",
  "title": "びわの収穫量",
  "description": "1年間に収穫されたびわの重さ。",
  "note": "農林水産省「作物統計調査」の果樹の値。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。2020年産では、収穫がない北海道・青森・岩手・秋田・山形・福島・茨城・群馬・富山・山梨・長野・岐阜と、調査対象が少なく公表されない滋賀は、順位に含まない。0は1tに満たない量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931839",
    "cdCat02": "003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931839"
  },
  "supplementalSources": [
    {"years": [2024], "source": {"kind": "estat", "statsDataId": "0004046683", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "奈良県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "高知県", "福岡県", "佐賀県", "熊本県", "宮崎県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0004046683"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2023], "source": {"kind": "estat", "statsDataId": "0002119822", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "奈良県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "高知県", "福岡県", "佐賀県", "熊本県", "宮崎県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002119822"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002117466", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "奈良県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "高知県", "福岡県", "佐賀県", "熊本県", "宮崎県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002117466"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002018860", "cdCat02": "1003", "areaAxis": {"axis": "cat01", "scheme": "name", "coverage": {"missing": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "奈良県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "高知県", "福岡県", "佐賀県", "熊本県", "宮崎県", "沖縄県"]}}, "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0002018860"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2018], "source": {"kind": "estat", "statsDataId": "0001791209", "cdCat02": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0001791209"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2017], "source": {"kind": "estat", "statsDataId": "0003287619", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003287619"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2016], "source": {"kind": "estat", "statsDataId": "0003216118", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003216118"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2015], "source": {"kind": "estat", "statsDataId": "0003169624", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003169624"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2013], "source": {"kind": "estat", "statsDataId": "0003103315", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003103315"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2012], "source": {"kind": "estat", "statsDataId": "0003093296", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003093296"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2011], "source": {"kind": "estat", "statsDataId": "0003078223", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003078223"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2010], "source": {"kind": "estat", "statsDataId": "0003072995", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003072995"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2008], "source": {"kind": "estat", "statsDataId": "0003021844", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021844"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2007], "source": {"kind": "estat", "statsDataId": "0003021983", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003021983"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2006], "source": {"kind": "estat", "statsDataId": "0003022184", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022184"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2005], "source": {"kind": "estat", "statsDataId": "0003022379", "cdCat01": "003", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022379"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124935",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124935"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048630",
        "cdCat01": "003",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048630"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2003, 2004],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313861",
        "cdCat01": "140",
        "cdCat02": "0690",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313861"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "crop-statistics",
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
  "isActive": true,
};

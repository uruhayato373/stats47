import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const paddyFieldGoingLandRentPer10a: MetricConfig = {
  "key": "paddy-field-going-land-rent-per-10a",
  "title": "稲作の田の地代の相場",
  "description": "水稲を作る田10a当たりの、その地域で実際に取り引きされている地代。",
  "note": "米を販売する個別経営の農家を抽出した標本調査の平均で、調査対象が少ない県ほど値がぶれやすい。対象がほとんど無い県は値が無い。北海道は2005〜2007年だけ札幌と函館に分かれて載っているため値が無い。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003423293",
    "cdCat01": "043",
    "displayName": "農業経営統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423293"
  },
  "denominator": "none",
  "surveyId": "agriculture-management-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290193",
        "cdCat01": "1140",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290193"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "rice-cost-2016-order"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290176",
        "cdCat01": "2320",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290176",
        "cdCat01": "2320",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001425",
        "cdCat01": "026",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "東京都",
              "神奈川県",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001425"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001429",
        "cdCat01": "026",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001429"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003007513",
        "cdCat01": "026",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "東京都",
              "神奈川県",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003007513"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003007517",
        "cdCat01": "026",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003007517"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012222",
        "cdCat02": "26",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "東京都",
              "神奈川県",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012222"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012226",
        "cdCat02": "26",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012226"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058345",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058345"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058349",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058349"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055601",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055601"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055605",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055605"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003068034",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003068034"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003068039",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003068039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086081",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086081"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086027",
        "cdCat01": "027",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086027"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003096259",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003096259"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003096260",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003096260"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106426",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106426"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106427",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106427"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142764",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142764"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142765",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142765"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003190996",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003190996"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003190997",
        "cdCat01": "041",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003190997"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001698699",
        "cdCat01": "043",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "滋賀県",
              "京都府",
              "大阪府",
              "兵庫県",
              "奈良県",
              "和歌山県",
              "鳥取県",
              "島根県",
              "岡山県",
              "広島県",
              "山口県",
              "徳島県",
              "香川県",
              "愛媛県",
              "高知県",
              "福岡県",
              "佐賀県",
              "長崎県",
              "熊本県",
              "大分県",
              "宮崎県",
              "鹿児島県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001698699"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001698703",
        "cdCat01": "043",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": {
            "missing": [
              "北海道",
              "青森県",
              "岩手県",
              "宮城県",
              "秋田県",
              "山形県",
              "福島県",
              "茨城県",
              "栃木県",
              "群馬県",
              "埼玉県",
              "千葉県",
              "東京都",
              "神奈川県",
              "新潟県",
              "富山県",
              "石川県",
              "福井県",
              "山梨県",
              "長野県",
              "岐阜県",
              "静岡県",
              "愛知県",
              "三重県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001698703"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001885413",
        "cdCat01": "044",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001885413"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001994104",
        "cdCat01": "1044",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001994104"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063920",
        "cdCat01": "1001",
        "cdCat02": "1044",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002118486",
        "cdCat01": "1001",
        "cdCat02": "1043",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002118486"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004038985",
        "cdCat01": "1001",
        "cdCat02": "1043",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name",
          "coverage": {
            "missing": [
              "東京都",
              "沖縄県"
            ]
          }
        },
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004038985"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2023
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

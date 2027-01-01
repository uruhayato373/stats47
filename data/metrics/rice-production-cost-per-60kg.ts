import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceProductionCostPer60kg: MetricConfig = {
  "key": "rice-production-cost-per-60kg",
  "title": "米60kgを作る生産費",
  "description": "米を60kg生産するのにかかる費用。資材費や労働費に、支払った利子と地代、自分の資本と土地の分の費用を加えた全算入生産費。",
  "note": "米を販売する個別経営の農家を抽出した標本調査の平均で、調査対象が少ない県ほど値がぶれやすい。対象がほとんど無い県は値が無い。北海道は2005〜2007年だけ札幌と函館に分かれて載っているため値が無い。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003423295",
    "cdCat01": "0920",
    "cdTab": "0180",
    "displayName": "農業経営統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423295"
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
        "statsDataId": "0003290195",
        "cdCat01": "2190",
        "cdTab": "0180",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290195"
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
        "statsDataId": "0003290178",
        "cdCat01": "2190",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290178"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290178",
        "cdCat01": "2190",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290178"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001427",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001427"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001431",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001431"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003007515",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003007515"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003007519",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003007519"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012224",
        "cdCat02": "54",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012224"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012228",
        "cdCat02": "54",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012228"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058347",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058347"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058351",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058351"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055603",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055603"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055607",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055607"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003068037",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003068037"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003068042",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003068042"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086064",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086064"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086083",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003096301",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003096301"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003096302",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003096302"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106401",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106401"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106402",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106402"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142708",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142709",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003190975",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003190975"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003190976",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003190976"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001698701",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001698701"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001698705",
        "cdCat01": "054",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001698705"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001885415",
        "cdCat01": "050",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001885415"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001994105",
        "cdCat01": "1050",
        "cdCat02": "1046,1047,1048,1049,1050,1051,1052,1053,1054,1055,1056,1057,1058,1059,1060,1061,1062,1063,1064,1065,1066,1067,1068,1069,1070,1071,1072,1073,1074,1075,1076,1077,1078,1079,1080,1081,1082,1083,1084,1085,1086,1087,1088,1089,1090",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001994105"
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
        "cdCat01": "1003",
        "cdCat02": "1198",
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
        "cdCat01": "1003",
        "cdCat02": "1202",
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
        "cdCat01": "1003",
        "cdCat02": "1202",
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

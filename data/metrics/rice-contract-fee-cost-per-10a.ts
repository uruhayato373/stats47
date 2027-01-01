import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceContractFeeCostPer10a: MetricConfig = {
  "key": "rice-contract-fee-cost-per-10a",
  "title": "米作りの10a当たり賃借料・料金",
  "description": "水稲を10a作るのに支払う、作業の委託料や施設の利用料などの費用。",
  "note": "米を販売する個別経営の農家を抽出した標本調査の平均で、調査対象が少ない県ほど値がぶれやすい。対象がほとんど無い県は値が無い。北海道は2005〜2007年だけ札幌と函館に分かれて載っているため値が無い。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003423294",
    "cdCat01": "0260",
    "cdTab": "0180",
    "displayName": "農業経営統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423294"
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
        "statsDataId": "0003290194",
        "cdCat01": "0900",
        "cdTab": "0180",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290194"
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
        "statsDataId": "0003290177",
        "cdCat01": "0900",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290177"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290177",
        "cdCat01": "0900",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290177"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001426",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001426"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001430",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001430"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003007514",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003007514"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003007518",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003007518"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012223",
        "cdCat02": "16",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012223"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012227",
        "cdCat02": "16",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012227"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058346",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058346"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003058350",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003058350"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055602",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055602"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055606",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055606"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003068036",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003068036"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003068041",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003068041"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086044",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086044"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086065",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086065"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003096282",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003096282"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003096283",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003096283"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106384",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106384"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106445",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106445"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142744",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142744"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142745",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142745"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003190957",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003190957"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003190958",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003190958"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001698700",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001698700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001698704",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001698704"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001885414",
        "cdCat01": "016",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0001885414"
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
        "cdCat01": "1016",
        "cdCat02": "1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1019,1020,1021,1022,1023,1024,1025,1026,1027,1028,1029,1030,1031,1032,1033,1034,1035,1036,1037,1038,1039,1040,1041,1042,1043,1044,1045",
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
        "cdCat01": "1002",
        "cdCat02": "1114",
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
        "cdCat01": "1002",
        "cdCat02": "1118",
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
        "cdCat01": "1002",
        "cdCat02": "1118",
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

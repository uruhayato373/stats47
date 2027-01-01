/**
 * AUTO-GENERATED — 手編集禁止
 *
 * 生成コマンド: npm run generate:ranking-prominence --workspace apps/web
 * 真実源: data/metrics/*.ts (git TS) + GSC snapshot (git 管理下)
 *
 * 索引面 (/ranking・ヘッダー・カテゴリ・関連ランキング) とホーム注目が
 * 共通で引く掲載価値スコアの確定結果。スコア式は
 * packages/data-configs/src/prominence/compute-prominence.ts を参照。
 *
 * 需要は桁バケットで量子化してあるため、GSC の週次の揺れではこのファイルは変わらない。
 */

export interface RankingRepresentative {
  rankingKey: string;
  /** 正準な統計名 */
  title: string;
  /** 読者向けの平易な指標名。正準名から決定規則で導出 */
  readerLabel?: string;
  /** 分母・内訳 (config の subtitle)。名前は metricDisplayName で組み立てる */
  subtitle?: string;
  /** 問いかけコピー。導出規則 + override で確定したもの */
  hook: string;
}

export interface CategoryProminence {
  categoryKey: string;
  categoryName: string;
  /** isActive な metric 件数 */
  count: number;
  /** 索引に出す代表 (6 件)。ヘッダーはこの先頭 4 件を使う */
  representatives: ReadonlyArray<RankingRepresentative>;
}

export interface HomeFeaturedProminence extends RankingRepresentative {
  categoryKey: string;
  /** 1 始まりの表示順 */
  order: number;
}

export const RANKING_PROMINENCE_CATEGORIES: ReadonlyArray<CategoryProminence> =
  [
  {
    "categoryKey": "landweather",
    "categoryName": "国土・気象",
    "count": 71,
    "representatives": [
      {
        "rankingKey": "habitable-area",
        "title": "可住地面積",
        "readerLabel": "可住地面積",
        "hook": "可住地面積が最も広い県は？"
      },
      {
        "rankingKey": "total-area-excluding-northern-territories-and-takeshima",
        "title": "総面積",
        "readerLabel": "総面積",
        "subtitle": "北方地域及び竹島を除く",
        "hook": "総面積が最も広い県は？"
      },
      {
        "rankingKey": "habitable-area-ratio",
        "title": "可住地面積割合",
        "readerLabel": "可住地面積割合",
        "hook": "可住地面積割合が最も高い県は？"
      },
      {
        "rankingKey": "annual-precipitation-days",
        "title": "年間降水日数",
        "readerLabel": "年間降水日数",
        "hook": "年間降水日数が最も多い県は？"
      },
      {
        "rankingKey": "annual-sunshine-duration",
        "title": "年間日照時間",
        "readerLabel": "日照時間",
        "hook": "日照時間が最も長い県は？"
      },
      {
        "rankingKey": "average-temperature",
        "title": "年平均気温",
        "readerLabel": "年平均気温",
        "hook": "年平均気温が最も高い県は？"
      }
    ]
  },
  {
    "categoryKey": "population",
    "categoryName": "人口・世帯",
    "count": 748,
    "representatives": [
      {
        "rankingKey": "births",
        "title": "出生数",
        "readerLabel": "出生数",
        "subtitle": "総数",
        "hook": "出生数が最も多い県は？"
      },
      {
        "rankingKey": "population-density-per-km2-inhabitable-area",
        "title": "可住地面積1km²当たり人口密度",
        "readerLabel": "可住地面積1km²当たり人口密度",
        "hook": "可住地面積1km²当たり人口密度が最も高い県は？"
      },
      {
        "rankingKey": "total-population",
        "title": "総人口",
        "readerLabel": "人口",
        "subtitle": "総数",
        "hook": "人口が最も多い県は？"
      },
      {
        "rankingKey": "young-population-ratio",
        "title": "15歳未満人口割合",
        "readerLabel": "15歳未満人口割合",
        "subtitle": "男女計",
        "hook": "15歳未満人口割合が最も高い県は？"
      },
      {
        "rankingKey": "births-third-child-plus",
        "title": "第3子以降の出生数",
        "readerLabel": "第3子以降の出生数",
        "subtitle": "子の住所地別・確定数",
        "hook": "第3子以降の出生数が最も多い県は？"
      },
      {
        "rankingKey": "census-population-change-rate-5y",
        "title": "5年間の人口増減率",
        "readerLabel": "5年間の人口増減率",
        "subtitle": "国勢調査",
        "hook": "5年間の人口増減率が最も高い県は？"
      }
    ]
  },
  {
    "categoryKey": "laborwage",
    "categoryName": "労働・賃金",
    "count": 1333,
    "representatives": [
      {
        "rankingKey": "employed-people-ratio-primary",
        "title": "第1次産業就業者比率",
        "readerLabel": "第1次産業就業者比率",
        "hook": "第1次産業就業者比率が最も高い県は？"
      },
      {
        "rankingKey": "unemployment-rate",
        "title": "完全失業率",
        "readerLabel": "完全失業率",
        "subtitle": "総数",
        "hook": "完全失業率が最も高い県は？"
      },
      {
        "rankingKey": "high-school-teacher-annual-income",
        "title": "高等学校教員の平均年収",
        "readerLabel": "高等学校教員の平均年収",
        "hook": "高等学校教員の平均年収が最も高い県は？"
      },
      {
        "rankingKey": "employed-persons",
        "title": "就業者数",
        "readerLabel": "就業者数",
        "subtitle": "総数",
        "hook": "就業者数が最も多い県は？"
      },
      {
        "rankingKey": "labor-force-population-city",
        "title": "労働力人口",
        "readerLabel": "労働力人口",
        "subtitle": "総数",
        "hook": "労働力人口が最も多い県は？"
      },
      {
        "rankingKey": "tertiary-industry-workers",
        "title": "第3次産業就業者数",
        "readerLabel": "第3次産業就業者数",
        "hook": "第3次産業就業者数が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "agriculture",
    "categoryName": "農林水産業",
    "count": 2387,
    "representatives": [
      {
        "rankingKey": "cultivated-area",
        "title": "耕地面積",
        "readerLabel": "耕地面積",
        "subtitle": "総面積",
        "hook": "耕地面積が最も広い県は？"
      },
      {
        "rankingKey": "fishery-species-catch-mackerel",
        "title": "サバ類漁獲量",
        "readerLabel": "サバ類漁獲量",
        "hook": "サバ類漁獲量が最も多い県は？"
      },
      {
        "rankingKey": "fishery-species-catch-snow-crab",
        "title": "ズワイガニ漁獲量",
        "readerLabel": "ズワイガニ漁獲量",
        "hook": "ズワイガニ漁獲量が最も多い県は？"
      },
      {
        "rankingKey": "fishery-species-catch-tuna",
        "title": "マグロ類漁獲量",
        "readerLabel": "マグロ類漁獲量",
        "hook": "マグロ類漁獲量が最も多い県は？"
      },
      {
        "rankingKey": "raw-milk-production",
        "title": "生乳生産量",
        "readerLabel": "生乳生産量",
        "subtitle": "年間の生乳生産量（出荷・未出荷を含む）",
        "hook": "生乳生産量が最も多い県は？"
      },
      {
        "rankingKey": "roundwood-sugi-production-volume",
        "title": "すぎの素材生産量",
        "readerLabel": "すぎの素材生産量",
        "hook": "すぎの素材生産量が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "miningindustry",
    "categoryName": "鉱工業",
    "count": 874,
    "representatives": [
      {
        "rankingKey": "manufacturing-shipment-amount",
        "title": "製造品出荷額等",
        "readerLabel": "製造品出荷額等",
        "subtitle": "総額",
        "hook": "製造品出荷額等が最も多い県は？"
      },
      {
        "rankingKey": "manufacturing-employees",
        "title": "製造業従業者数",
        "readerLabel": "製造業従業者数",
        "hook": "製造業従業者数が最も多い県は？"
      },
      {
        "rankingKey": "manufacturing-industry-added-value",
        "title": "製造業付加価値額",
        "readerLabel": "製造業付加価値額",
        "hook": "製造業付加価値額が最も多い県は？"
      },
      {
        "rankingKey": "food-manufacturing-establishments",
        "title": "食料品製造業の事業所数",
        "readerLabel": "食料品製造業の事業所数",
        "subtitle": "中分類09・個人経営を除く全規模・再集計参考値",
        "hook": "食料品製造業の事業所数が最も多い県は？"
      },
      {
        "rankingKey": "food-manufacturing-shipment-amount",
        "title": "食料品製造業の製造品出荷額等",
        "readerLabel": "食料品製造業の製造品出荷額等",
        "subtitle": "中分類09・個人経営を除く全規模・再集計参考値",
        "hook": "食料品製造業の製造品出荷額等が最も多い県は？"
      },
      {
        "rankingKey": "factory-foundation-registration-count",
        "title": "工場財団の登記の件数",
        "readerLabel": "工場財団の登記の件数",
        "hook": "工場財団の登記の件数が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "commercial",
    "categoryName": "商業・サービス業",
    "count": 1104,
    "representatives": [
      {
        "rankingKey": "annual-sales-amount",
        "title": "商業年間商品販売額",
        "readerLabel": "商業年間商品販売額",
        "subtitle": "総額",
        "hook": "商業年間商品販売額が最も多い県は？"
      },
      {
        "rankingKey": "manufacturing-establishments",
        "title": "製造業事業所数",
        "readerLabel": "製造業事業所数",
        "hook": "製造業事業所数が最も多い県は？"
      },
      {
        "rankingKey": "public-bath-count",
        "title": "一般公衆浴場数",
        "readerLabel": "一般公衆浴場数",
        "subtitle": "総数",
        "hook": "一般公衆浴場数が最も多い県は？"
      },
      {
        "rankingKey": "manufacturing-establishment-site-area",
        "title": "製造業事業所敷地面積",
        "readerLabel": "製造業事業所敷地面積",
        "hook": "製造業事業所敷地面積が最も広い県は？"
      },
      {
        "rankingKey": "retail-annual-sales",
        "title": "年間商品販売額",
        "readerLabel": "年間商品販売額",
        "subtitle": "小売業",
        "hook": "年間商品販売額が最も多い県は？"
      },
      {
        "rankingKey": "restaurant-count",
        "title": "飲食店数",
        "readerLabel": "飲食店数",
        "subtitle": "総数",
        "hook": "飲食店数が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "economy",
    "categoryName": "企業・家計・経済",
    "count": 3023,
    "representatives": [
      {
        "rankingKey": "natto-consumption-expenditure",
        "title": "納豆消費支出額",
        "readerLabel": "納豆への支出",
        "hook": "納豆への支出が最も多い都市は？"
      },
      {
        "rankingKey": "per-taxpayer-taxable-income",
        "title": "課税対象所得",
        "readerLabel": "課税対象所得",
        "subtitle": "所得割の納税義務者1人当たり",
        "hook": "課税対象所得が最も高い県は？"
      },
      {
        "rankingKey": "bread-consumption-quantity",
        "title": "パン消費量",
        "readerLabel": "パン消費量",
        "subtitle": "食パンと他のパンの合計",
        "hook": "パン消費量が最も多い都市は？"
      },
      {
        "rankingKey": "pork-consumption-quantity",
        "title": "豚肉消費量",
        "readerLabel": "豚肉消費量",
        "hook": "豚肉消費量が最も多い都市は？"
      },
      {
        "rankingKey": "cup-noodles-consumption-expenditure",
        "title": "カップ麺消費支出額",
        "readerLabel": "カップ麺への支出",
        "hook": "カップ麺への支出が最も多い都市は？"
      },
      {
        "rankingKey": "curtain-consumption-expenditure",
        "title": "カーテン消費支出額",
        "readerLabel": "カーテンへの支出",
        "hook": "カーテンへの支出が最も多い都市は？"
      }
    ]
  },
  {
    "categoryKey": "construction",
    "categoryName": "住宅・土地・建設",
    "count": 695,
    "representatives": [
      {
        "rankingKey": "new-condo-starts",
        "title": "着工新設分譲住宅数",
        "readerLabel": "着工新設分譲住宅数",
        "subtitle": "総数",
        "hook": "着工新設分譲住宅数が最も多い県は？"
      },
      {
        "rankingKey": "new-housing-starts",
        "title": "着工新設住宅戸数",
        "readerLabel": "着工新設住宅戸数",
        "hook": "着工新設住宅戸数が最も多い県は？"
      },
      {
        "rankingKey": "new-owner-occupied-starts",
        "title": "着工新設持家数",
        "readerLabel": "着工新設持家数",
        "hook": "着工新設持家数が最も多い県は？"
      },
      {
        "rankingKey": "floor-area-per-dwelling-owner",
        "title": "持ち家住宅の延べ面積",
        "readerLabel": "持ち家住宅の延べ面積",
        "subtitle": "1住宅当たり",
        "hook": "持ち家住宅の延べ面積が最も広い県は？"
      },
      {
        "rankingKey": "factory-location-area-annual",
        "title": "工場立地敷地面積（都道府県別・年次）",
        "readerLabel": "工場立地敷地面積（都道府県別・年次）",
        "hook": "工場立地敷地面積（都道府県別・年次）が最も広い県は？"
      },
      {
        "rankingKey": "owner-occupied-housing-ratio",
        "title": "持ち家比率",
        "readerLabel": "持ち家比率",
        "hook": "持ち家比率が最も高い県は？"
      }
    ]
  },
  {
    "categoryKey": "energy",
    "categoryName": "エネルギー・水",
    "count": 73,
    "representatives": [
      {
        "rankingKey": "final-disposal-site-remaining-capacity",
        "title": "最終処分場残余容量",
        "readerLabel": "最終処分場残余容量",
        "hook": "最終処分場残余容量が最も多い県は？"
      },
      {
        "rankingKey": "gasoline-sales-volume",
        "title": "ガソリン販売量",
        "readerLabel": "ガソリン販売量",
        "hook": "ガソリン販売量が最も多い県は？"
      },
      {
        "rankingKey": "electricity-demand",
        "title": "電力需要量",
        "readerLabel": "電力需要量",
        "hook": "電力需要量が最も多い県は？"
      },
      {
        "rankingKey": "electricity-generation-capacity",
        "title": "発電電力量",
        "readerLabel": "発電電力量",
        "hook": "発電電力量が最も多い県は？"
      },
      {
        "rankingKey": "wind-power-capacity",
        "title": "風力発電導入量（設備容量）",
        "readerLabel": "風力発電導入量（設備容量）",
        "subtitle": "発電容量",
        "hook": "風力発電導入量（設備容量）が最も多い県は？"
      },
      {
        "rankingKey": "utilities-expenditure-ratio-multi-person-households",
        "title": "光熱・水道費割合",
        "readerLabel": "光熱・水道費割合",
        "hook": "光熱・水道費割合が最も高い都市は？"
      }
    ]
  },
  {
    "categoryKey": "tourism",
    "categoryName": "運輸・観光",
    "count": 121,
    "representatives": [
      {
        "rankingKey": "room-utilization-rate",
        "title": "客室稼働率",
        "readerLabel": "客室稼働率",
        "hook": "客室稼働率が最も高い県は？"
      },
      {
        "rankingKey": "kei-car-count",
        "title": "軽自動車等台数",
        "readerLabel": "軽自動車等台数",
        "hook": "軽自動車等台数が最も多い県は？"
      },
      {
        "rankingKey": "moped-count",
        "title": "原動機付自転車台数",
        "readerLabel": "原動機付自転車台数",
        "hook": "原動機付自転車台数が最も多い県は？"
      },
      {
        "rankingKey": "air-cargo-transport",
        "title": "航空貨物輸送量",
        "readerLabel": "航空貨物輸送量",
        "hook": "航空貨物輸送量が最も多い県は？"
      },
      {
        "rankingKey": "truck-operators",
        "title": "トラック事業者",
        "readerLabel": "トラック事業者",
        "hook": "トラック事業者が最も多い県は？"
      },
      {
        "rankingKey": "jr-freight-shipment",
        "title": "ＪＲ貨物発送量",
        "readerLabel": "ＪＲ貨物発送量",
        "subtitle": "総数",
        "hook": "ＪＲ貨物発送量が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "educationsports",
    "categoryName": "教育・文化・スポーツ",
    "count": 1670,
    "representatives": [
      {
        "rankingKey": "avg-height-high-school-2nd-male",
        "title": "平均身長",
        "readerLabel": "平均身長",
        "subtitle": "高校2年・男子",
        "hook": "平均身長が最も高い県は？"
      },
      {
        "rankingKey": "elementary-school-children-count",
        "title": "小学校児童数",
        "readerLabel": "小学校児童数",
        "subtitle": "総数",
        "hook": "小学校児童数が最も多い県は？"
      },
      {
        "rankingKey": "junior-high-school-students-count",
        "title": "中学校生徒数",
        "readerLabel": "中学校生徒数",
        "subtitle": "総数",
        "hook": "中学校生徒数が最も多い県は？"
      },
      {
        "rankingKey": "elementary-school-count",
        "title": "小学校数",
        "readerLabel": "小学校数",
        "subtitle": "総数",
        "hook": "小学校数が最も多い県は？"
      },
      {
        "rankingKey": "high-school-count",
        "title": "高等学校数",
        "readerLabel": "高等学校数",
        "subtitle": "総数",
        "hook": "高等学校数が最も多い県は？"
      },
      {
        "rankingKey": "high-school-students",
        "title": "高等学校生徒数",
        "readerLabel": "高等学校生徒数",
        "subtitle": "総数",
        "hook": "高等学校生徒数が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "administrativefinancial",
    "categoryName": "行財政",
    "count": 476,
    "representatives": [
      {
        "rankingKey": "local-allocation-tax-prefecture",
        "title": "地方交付税",
        "readerLabel": "地方交付税",
        "subtitle": "都道府県財政",
        "hook": "地方交付税が最も多い県は？"
      },
      {
        "rankingKey": "local-allocation-tax-ratio-pref-finance",
        "title": "地方交付税割合",
        "readerLabel": "地方交付税割合",
        "subtitle": "都道府県財政",
        "hook": "地方交付税割合が最も高い県は？"
      },
      {
        "rankingKey": "public-assistance-purpose-expense-municipal",
        "title": "生活保護費",
        "readerLabel": "生活保護費",
        "subtitle": "市町村財政",
        "hook": "生活保護費が最も多い県は？"
      },
      {
        "rankingKey": "municipal-general-administration-staff",
        "title": "一般行政部門職員数",
        "readerLabel": "一般行政部門職員数",
        "subtitle": "市町村",
        "hook": "一般行政部門職員数が最も多い県は？"
      },
      {
        "rankingKey": "business-tax",
        "title": "事業税",
        "readerLabel": "事業税",
        "hook": "事業税が最も多い県は？"
      },
      {
        "rankingKey": "local-tax-prefecture",
        "title": "地方税",
        "readerLabel": "地方税",
        "subtitle": "都道府県財政",
        "hook": "地方税が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "safetyenvironment",
    "categoryName": "司法・安全・環境",
    "count": 700,
    "representatives": [
      {
        "rankingKey": "garbage-total-output",
        "title": "ごみ総排出量",
        "readerLabel": "ごみ総排出量",
        "subtitle": "総数",
        "hook": "ごみ総排出量が最も多い県は？"
      },
      {
        "rankingKey": "police-officer-count",
        "title": "警察官数",
        "readerLabel": "警察官数",
        "subtitle": "総数",
        "hook": "警察官数が最も多い県は？"
      },
      {
        "rankingKey": "waste-recycling-rate",
        "title": "ごみのリサイクル率",
        "readerLabel": "ごみのリサイクル率",
        "hook": "ごみのリサイクル率が最も高い県は？"
      },
      {
        "rankingKey": "waste-treated-total",
        "title": "ごみ処理量",
        "readerLabel": "ごみ処理量",
        "subtitle": "総量",
        "hook": "ごみ処理量が最も多い県は？"
      },
      {
        "rankingKey": "waste-per-capita-per-day",
        "title": "1人1日当たりのごみ排出量",
        "readerLabel": "1人1日当たりのごみ排出量",
        "hook": "1人1日当たりのごみ排出量が最も多い県は？"
      },
      {
        "rankingKey": "drug-enforcement-arrest-count",
        "title": "覚醒剤取締検挙件数",
        "readerLabel": "覚醒剤取締検挙件数",
        "subtitle": "総数",
        "hook": "覚醒剤取締検挙件数が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "socialsecurity",
    "categoryName": "社会保障・衛生",
    "count": 1962,
    "representatives": [
      {
        "rankingKey": "death-count",
        "title": "死亡数",
        "readerLabel": "死亡数",
        "subtitle": "総数",
        "hook": "死亡数が最も多い県は？"
      },
      {
        "rankingKey": "households-on-public-assistance",
        "title": "生活保護被保護実世帯数",
        "readerLabel": "生活保護被保護実世帯数",
        "subtitle": "総数",
        "hook": "生活保護被保護実世帯数が最も多い県は？"
      },
      {
        "rankingKey": "psychiatric-bed-count",
        "title": "精神病床数",
        "readerLabel": "精神病床数",
        "subtitle": "総数",
        "hook": "精神病床数が最も多い県は？"
      },
      {
        "rankingKey": "treatment-rate-mood-disorder-outpatient",
        "title": "気分障害（うつ病を含む）の受療率（外来）",
        "readerLabel": "気分障害（うつ病を含む）の受療率（外来）",
        "subtitle": "外来患者の受療率",
        "hook": "気分障害（うつ病を含む）の受療率（外来）が最も高い県は？"
      },
      {
        "rankingKey": "general-hospital-count",
        "title": "一般病院数",
        "readerLabel": "一般病院数",
        "subtitle": "総数",
        "hook": "一般病院数が最も多い県は？"
      },
      {
        "rankingKey": "nhi-insured-persons",
        "title": "国民健康保険被保険者数",
        "readerLabel": "国民健康保険被保険者数",
        "subtitle": "総数",
        "hook": "国民健康保険被保険者数が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "international",
    "categoryName": "国際",
    "count": 38,
    "representatives": [
      {
        "rankingKey": "resident-foreigner-china",
        "title": "在留外国人数（中国）",
        "readerLabel": "在留外国人数（中国）",
        "subtitle": "中国出身",
        "hook": "在留外国人数（中国）が最も多い県は？"
      },
      {
        "rankingKey": "japanese-overseas-departures",
        "title": "海外渡航した日本人の数",
        "readerLabel": "海外渡航した日本人の数",
        "subtitle": "全年齢",
        "hook": "海外渡航した日本人の数が最も多い県は？"
      },
      {
        "rankingKey": "japanese-overseas-departures-female",
        "title": "海外渡航した日本人女性の数",
        "readerLabel": "海外渡航した日本人女性の数",
        "hook": "海外渡航した日本人女性の数が最も多い県は？"
      },
      {
        "rankingKey": "japanese-overseas-departures-male",
        "title": "海外渡航した日本人男性の数",
        "readerLabel": "海外渡航した日本人男性の数",
        "hook": "海外渡航した日本人男性の数が最も多い県は？"
      },
      {
        "rankingKey": "japanese-overseas-departures-female-share",
        "title": "日本人の海外渡航者に占める女性の割合",
        "readerLabel": "日本人の海外渡航者に占める女性の割合",
        "hook": "日本人の海外渡航者に占める女性の割合が最も高い県は？"
      },
      {
        "rankingKey": "international-divorce-rate",
        "title": "国際離婚の割合",
        "readerLabel": "国際離婚の割合",
        "hook": "国際離婚の割合が最も高い県は？"
      }
    ]
  },
  {
    "categoryKey": "infrastructure",
    "categoryName": "社会基盤施設",
    "count": 488,
    "representatives": [
      {
        "rankingKey": "road-expressway-length",
        "title": "道路実延長（高速道路）",
        "readerLabel": "道路実延長（高速道路）",
        "subtitle": "高速道路のみ",
        "hook": "道路実延長（高速道路）が最も長い県は？"
      },
      {
        "rankingKey": "main-road-paving-rate",
        "title": "主要道路舗装率",
        "readerLabel": "主要道路舗装率",
        "hook": "主要道路舗装率が最も高い県は？"
      },
      {
        "rankingKey": "port-cargo-export",
        "title": "輸出貨物量（港湾統計）",
        "readerLabel": "輸出貨物量（港湾統計）",
        "hook": "輸出貨物量（港湾統計）が最も多い県は？"
      },
      {
        "rankingKey": "port-container-count",
        "title": "コンテナ取扱個数（港湾統計）",
        "readerLabel": "コンテナ取扱個数（港湾統計）",
        "hook": "コンテナ取扱個数（港湾統計）が最も多い県は？"
      },
      {
        "rankingKey": "commuters-to-other-prefecture",
        "title": "他県への通勤・通学者数",
        "readerLabel": "他県への通勤・通学者数",
        "subtitle": "総数",
        "hook": "他県への通勤・通学者数が最も多い県は？"
      },
      {
        "rankingKey": "water-supply-population",
        "title": "上水道給水人口",
        "readerLabel": "上水道給水人口",
        "hook": "上水道給水人口が最も多い県は？"
      }
    ]
  },
  {
    "categoryKey": "ict",
    "categoryName": "情報通信・科学技術",
    "count": 301,
    "representatives": [
      {
        "rankingKey": "public-phone-count",
        "title": "公衆電話設置台数",
        "readerLabel": "公衆電話設置台数",
        "subtitle": "総数",
        "hook": "公衆電話設置台数が最も多い県は？"
      },
      {
        "rankingKey": "post-office-count",
        "title": "郵便局数",
        "readerLabel": "郵便局数",
        "subtitle": "総数",
        "hook": "郵便局数が最も多い県は？"
      },
      {
        "rankingKey": "satellite-broadcast-reception-contracts",
        "title": "衛星放送受信契約数",
        "readerLabel": "衛星放送受信契約数",
        "hook": "衛星放送受信契約数が最も多い県は？"
      },
      {
        "rankingKey": "broadcast-reception-contracts",
        "title": "テレビ放送受信契約数",
        "readerLabel": "テレビ放送受信契約数",
        "hook": "テレビ放送受信契約数が最も多い県は？"
      },
      {
        "rankingKey": "telephone-subscription-count",
        "title": "電話加入数",
        "readerLabel": "電話加入数",
        "subtitle": "総数",
        "hook": "電話加入数が最も多い県は？"
      },
      {
        "rankingKey": "transport-communication-expenditure-ratio-multi-person-households",
        "title": "交通・通信費割合",
        "readerLabel": "交通・通信費割合",
        "hook": "交通・通信費割合が最も高い都市は？"
      }
    ]
  }
];

export const HOME_FEATURED_PROMINENCE: ReadonlyArray<HomeFeaturedProminence> =
  [
  {
    "rankingKey": "avg-height-high-school-2nd-male",
    "title": "平均身長",
    "readerLabel": "平均身長",
    "subtitle": "高校2年・男子",
    "hook": "平均身長が最も高い県は？",
    "categoryKey": "educationsports",
    "order": 1
  },
  {
    "rankingKey": "manufacturing-shipment-amount",
    "title": "製造品出荷額等",
    "readerLabel": "製造品出荷額等",
    "subtitle": "総額",
    "hook": "製造品出荷額等が最も多い県は？",
    "categoryKey": "miningindustry",
    "order": 2
  },
  {
    "rankingKey": "local-allocation-tax-prefecture",
    "title": "地方交付税",
    "readerLabel": "地方交付税",
    "subtitle": "都道府県財政",
    "hook": "地方交付税が最も多い県は？",
    "categoryKey": "administrativefinancial",
    "order": 3
  },
  {
    "rankingKey": "annual-sales-amount",
    "title": "商業年間商品販売額",
    "readerLabel": "商業年間商品販売額",
    "subtitle": "総額",
    "hook": "商業年間商品販売額が最も多い県は？",
    "categoryKey": "commercial",
    "order": 4
  },
  {
    "rankingKey": "births",
    "title": "出生数",
    "readerLabel": "出生数",
    "subtitle": "総数",
    "hook": "出生数が最も多い県は？",
    "categoryKey": "population",
    "order": 5
  },
  {
    "rankingKey": "garbage-total-output",
    "title": "ごみ総排出量",
    "readerLabel": "ごみ総排出量",
    "subtitle": "総数",
    "hook": "ごみ総排出量が最も多い県は？",
    "categoryKey": "safetyenvironment",
    "order": 6
  },
  {
    "rankingKey": "habitable-area",
    "title": "可住地面積",
    "readerLabel": "可住地面積",
    "hook": "可住地面積が最も広い県は？",
    "categoryKey": "landweather",
    "order": 7
  },
  {
    "rankingKey": "natto-consumption-expenditure",
    "title": "納豆消費支出額",
    "readerLabel": "納豆への支出",
    "hook": "納豆への支出が最も多い都市は？",
    "categoryKey": "economy",
    "order": 8
  }
];

/**
 * 索引が代表として出すキーの平坦な一覧。
 *
 * カテゴリを跨ぐ面 (survey ページ・items.json の並び順) が「代表かどうか」を
 * 判定するのに使う。各所で RANKING_PROMINENCE_CATEGORIES を flatMap し直すと
 * 構築規則が分散するので、ここで 1 度だけ出す。
 */
export const REPRESENTATIVE_RANKING_KEYS: ReadonlyArray<string> =
  [
  "habitable-area",
  "total-area-excluding-northern-territories-and-takeshima",
  "habitable-area-ratio",
  "annual-precipitation-days",
  "annual-sunshine-duration",
  "average-temperature",
  "births",
  "population-density-per-km2-inhabitable-area",
  "total-population",
  "young-population-ratio",
  "births-third-child-plus",
  "census-population-change-rate-5y",
  "employed-people-ratio-primary",
  "unemployment-rate",
  "high-school-teacher-annual-income",
  "employed-persons",
  "labor-force-population-city",
  "tertiary-industry-workers",
  "cultivated-area",
  "fishery-species-catch-mackerel",
  "fishery-species-catch-snow-crab",
  "fishery-species-catch-tuna",
  "raw-milk-production",
  "roundwood-sugi-production-volume",
  "manufacturing-shipment-amount",
  "manufacturing-employees",
  "manufacturing-industry-added-value",
  "food-manufacturing-establishments",
  "food-manufacturing-shipment-amount",
  "factory-foundation-registration-count",
  "annual-sales-amount",
  "manufacturing-establishments",
  "public-bath-count",
  "manufacturing-establishment-site-area",
  "retail-annual-sales",
  "restaurant-count",
  "natto-consumption-expenditure",
  "per-taxpayer-taxable-income",
  "bread-consumption-quantity",
  "pork-consumption-quantity",
  "cup-noodles-consumption-expenditure",
  "curtain-consumption-expenditure",
  "new-condo-starts",
  "new-housing-starts",
  "new-owner-occupied-starts",
  "floor-area-per-dwelling-owner",
  "factory-location-area-annual",
  "owner-occupied-housing-ratio",
  "final-disposal-site-remaining-capacity",
  "gasoline-sales-volume",
  "electricity-demand",
  "electricity-generation-capacity",
  "wind-power-capacity",
  "utilities-expenditure-ratio-multi-person-households",
  "room-utilization-rate",
  "kei-car-count",
  "moped-count",
  "air-cargo-transport",
  "truck-operators",
  "jr-freight-shipment",
  "avg-height-high-school-2nd-male",
  "elementary-school-children-count",
  "junior-high-school-students-count",
  "elementary-school-count",
  "high-school-count",
  "high-school-students",
  "local-allocation-tax-prefecture",
  "local-allocation-tax-ratio-pref-finance",
  "public-assistance-purpose-expense-municipal",
  "municipal-general-administration-staff",
  "business-tax",
  "local-tax-prefecture",
  "garbage-total-output",
  "police-officer-count",
  "waste-recycling-rate",
  "waste-treated-total",
  "waste-per-capita-per-day",
  "drug-enforcement-arrest-count",
  "death-count",
  "households-on-public-assistance",
  "psychiatric-bed-count",
  "treatment-rate-mood-disorder-outpatient",
  "general-hospital-count",
  "nhi-insured-persons",
  "resident-foreigner-china",
  "japanese-overseas-departures",
  "japanese-overseas-departures-female",
  "japanese-overseas-departures-male",
  "japanese-overseas-departures-female-share",
  "international-divorce-rate",
  "road-expressway-length",
  "main-road-paving-rate",
  "port-cargo-export",
  "port-container-count",
  "commuters-to-other-prefecture",
  "water-supply-population",
  "public-phone-count",
  "post-office-count",
  "satellite-broadcast-reception-contracts",
  "broadcast-reception-contracts",
  "telephone-subscription-count",
  "transport-communication-expenditure-ratio-multi-person-households"
];

/**
 * 県データブック (AREA_DATABOOK_TEMPLATE) の指標だけの掲載価値スコア (0〜1)。
 *
 * 県の「特徴」の選定 (packages/area-profile/src/highlights) が、順位の極端さが同じ候補の
 * タイブレークに使う。databook.json の exporter が焼き込み、Web と SNS は焼き込み値を読む。
 */
export const AREA_HIGHLIGHT_PROMINENCE: Readonly<Record<string, number>> =
  {
  "active-job-opening-ratio": 0.7,
  "agricultural-output": 0.8313,
  "ambulance-hospital-arrival-time": 0.6313,
  "annual-income-per-household": 0.565,
  "annual-precipitation": 0.775,
  "annual-sunshine-duration": 0.8313,
  "average-age-of-first-marriage-husband": 0.6287,
  "average-age-of-first-marriage-wife": 0.8113,
  "average-height-high-school-second-grade-female": 0.8175,
  "average-relative-humidity": 0.55,
  "average-temperature": 0.8313,
  "average-weight-high-school-second-grade-female": 0.705,
  "average-weight-high-school-second-grade-male": 0.48,
  "avg-height-high-school-2nd-male": 1,
  "beef-cattle-count": 0.8313,
  "beef-consumption-quantity": 0.8841,
  "certified-childcare-center-count-per-100k-0-5": 0.6725,
  "chicken-consumption-expenditure": 0.775,
  "chinese-noodles-consumption-expenditure": 0.775,
  "city-and-ward-count": 0.375,
  "cleaning-shop-count-per-100k": 0.775,
  "consumer-price-difference-index-housing": 0.7325,
  "consumer-price-difference-index-overall": 0.7325,
  "consumption-expenditure-multi-person-households-per-month": 0.775,
  "criminal-arrest-rate": 0.7188,
  "crude-birth-rate": 0.8313,
  "crude-death-rate": 0.55,
  "cultivated-land-area-ratio": 0.55,
  "culture-recreation-expenditure-ratio-multi-person-households": 0.775,
  "current-savings-balance-multi-person-households": 0.3251,
  "dairy-cattle-count": 0.8313,
  "education-expenditure-ratio-multi-person-households": 0.7188,
  "elderly-couple-only-household-ratio": 0.5529,
  "employee-ratio-10-29-employee-establishments-private": 0.4762,
  "engel-coefficient": 0.8278,
  "female-scheduled-earnings": 0.6949,
  "final-energy-consumption-per-capita": 0.5164,
  "financial-debt-balance": 0.3313,
  "floor-area-per-dwelling-owner": 0.8025,
  "food-expenditure-ratio-multi-person-households": 0.6625,
  "food-self-sufficiency-rate-calorie": 0.8566,
  "forest-area-ratio": 0.4049,
  "fresh-udon-soba-consumption-expenditure": 0.7188,
  "future-population-change-rate-2050": 0.5188,
  "gas-station-count-per-100km": 0.6625,
  "green-tea-consumption-expenditure": 0.7188,
  "healthy-life-expectancy-female": 0.6288,
  "healthy-life-expectancy-male": 0.5588,
  "heatstroke-emergency-transports-per-100k": 0.28,
  "households": 0.7153,
  "kindergarten-count-per-100k-3-5": 0.6487,
  "layer-hen-count": 0.775,
  "library-count-per-million": 0.6675,
  "life-expectancy-0-female": 0.49,
  "life-expectancy-0-male": 0.6162,
  "male-scheduled-earnings": 0.5824,
  "manufacturing-establishments": 0.9437,
  "manufacturing-industry-added-value": 0.8313,
  "manufacturing-shipment-amount": 1,
  "marine-aquaculture-harvest": 0.775,
  "marine-fishery-catch": 0.8313,
  "minimum-wage-by-region": 0.7558,
  "museum-count-per-million": 0.7829,
  "nature-park-area-ratio": 0.55,
  "owner-occupied-housing-ratio": 0.785,
  "per-capita-prefectural-income-h27": 0.635,
  "pharmacy-sunday-opening-registered-per-100k": 0.3438,
  "pig-count": 0.8313,
  "population-density-per-km2-total-area": 0.8313,
  "residential-land-price-change-rate": 0.55,
  "rice-harvest-volume": 0.7188,
  "road-traffic-congestion": 0.5375,
  "room-utilization-rate": 0.8164,
  "sake-consumption-expenditure": 0.6625,
  "salt-intake-female-age-adjusted": 0.5913,
  "salt-intake-male-age-adjusted": 0.4788,
  "self-financing-ratio": 0.5313,
  "sewage-treatment-coverage-rate": 0.6313,
  "sex-ratio-total": 0.7188,
  "single-person-household-ratio": 0.7287,
  "suicide-rate-per-100k": 0.5308,
  "taxpayer-ratio-per-pref-resident": 0.55,
  "total-area-excluding-northern-territories-and-takeshima": 0.9437,
  "total-fertility-rate": 0.775,
  "total-overnight-guests": 0.7039,
  "total-overnight-guests-foreign": 0.7039,
  "total-population": 0.9437,
  "total-production-in-the-prefecture": 0.5713,
  "town-and-village-count": 0.375,
  "traffic-accident-count": 0.775,
  "transport-communication-expenditure-ratio-multi-person-households": 0.6625,
  "unemployment-rate": 0.785,
  "vegetable-intake-female-age-adjusted": 0.5913,
  "vegetable-intake-male-age-adjusted": 0.4788,
  "water-supply-population-ratio-2012on": 0.4459
};

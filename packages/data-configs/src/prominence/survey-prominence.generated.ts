/**
 * AUTO-GENERATED — 手編集禁止
 *
 * 生成コマンド: npm run generate:ranking-prominence --workspace apps/web
 * 真実源: data/metrics/*.ts + data/surveys/editorial/editorial.json (読者の問い) + GSC snapshot
 *
 * 調査一覧 (/survey) のカードに出す、調査ごとの代表の指標 (3 件) とアイコンのカテゴリ。
 * 代表は調査の解説の台帳の「読者の問い」の指標を先に、足りない分を掲載価値の高い順で埋める。
 * サーバーの調査一覧だけが読む (ヘッダーが読む ranking-prominence.generated.ts とは分ける)。
 */

export interface SurveyRepresentative {
  rankingKey: string;
  /** 正準な統計名 */
  title: string;
  /** 読者向けの平易な指標名 */
  readerLabel?: string;
  /** 分母・内訳 (config の subtitle)。名前は metricDisplayName で組み立てる */
  subtitle?: string;
}

export interface SurveyProminence {
  /** アイコンに使うカテゴリ (その調査の公開中の指標で最も多いカテゴリ) */
  categoryKey: string;
  representatives: ReadonlyArray<SurveyRepresentative>;
}

export const SURVEY_PROMINENCE: Readonly<Record<string, SurveyProminence>> =
  {
  "academic-achievement-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "academic-achievement-test-average-rate",
        "title": "全国学力テスト平均正答率",
        "readerLabel": "全国学力テスト平均正答率",
        "subtitle": "公立小学校6年生の国語・算数と公立中学校3年生の国語・数学の平均正答率の単純平均"
      },
      {
        "rankingKey": "national-assessment-elementary-breakfast-rate",
        "title": "朝食を毎日食べている小学生の割合",
        "readerLabel": "朝食を毎日食べている小学生の割合",
        "subtitle": "全国学力・学習状況調査(公立・小6)"
      },
      {
        "rankingKey": "national-assessment-elementary-study-1h-plus-rate",
        "title": "平日に1時間以上勉強する小学生の割合",
        "readerLabel": "平日に1時間以上勉強する小学生の割合",
        "subtitle": "全国学力・学習状況調査(公立・小6)"
      }
    ]
  },
  "accommodation-survey": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "total-overnight-guests",
        "title": "延べ宿泊者数",
        "readerLabel": "延べ宿泊者数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "total-overnight-guests-foreign",
        "title": "外国人延べ宿泊者数",
        "readerLabel": "外国人延べ宿泊者数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "room-utilization-rate",
        "title": "客室稼働率",
        "readerLabel": "客室稼働率"
      }
    ]
  },
  "administrative-investment-report": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "total-administrative-investment",
        "title": "行政総投資額",
        "readerLabel": "行政総投資額"
      },
      {
        "rankingKey": "general-project-investment-road",
        "title": "一般事業投資額",
        "readerLabel": "一般事業投資額",
        "subtitle": "道路"
      },
      {
        "rankingKey": "general-project-investment-educational-facilities",
        "title": "一般事業投資額",
        "readerLabel": "一般事業投資額",
        "subtitle": "文教施設"
      }
    ]
  },
  "after-school-club-status-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "after-school-club-waiting-children",
        "title": "放課後児童クラブの待機児童数",
        "readerLabel": "放課後児童クラブの待機児童数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "after-school-club-waiting-children-per-100-registered",
        "title": "放課後児童クラブの待機児童数",
        "readerLabel": "放課後児童クラブの待機児童数",
        "subtitle": "登録児童100人当たり"
      },
      {
        "rankingKey": "after-school-club-registered-children",
        "title": "放課後児童クラブの登録児童数",
        "readerLabel": "放課後児童クラブの登録児童数"
      }
    ]
  },
  "age-adjusted-mortality-statistics": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "age-adjusted-mortality-male",
        "title": "年齢構成の差をならした死亡率",
        "readerLabel": "年齢構成の差をならした死亡率",
        "subtitle": "男性・人口10万人当たり"
      },
      {
        "rankingKey": "age-adjusted-mortality-female",
        "title": "年齢構成の差をならした死亡率",
        "readerLabel": "年齢構成の差をならした死亡率",
        "subtitle": "女性・人口10万人当たり"
      },
      {
        "rankingKey": "breast-cancer-asr75-mortality-female",
        "title": "乳がん 75歳未満年齢調整死亡率",
        "readerLabel": "乳がん75歳未満年齢調整死亡率",
        "subtitle": "女性・人口10万人対"
      }
    ]
  },
  "agricultural-cooperative-count-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "agri-cooperative-corporation-count",
        "title": "農事組合法人の数",
        "readerLabel": "農事組合法人の数"
      },
      {
        "rankingKey": "agri-cooperative-count",
        "title": "農業協同組合の数",
        "readerLabel": "農業協同組合の数"
      },
      {
        "rankingKey": "beef-cattle-cooperative-corporation-count",
        "title": "肉用牛の農事組合法人の数",
        "readerLabel": "肉用牛の農事組合法人の数"
      }
    ]
  },
  "agricultural-cooperative-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "ja-automobile-supply-value",
        "title": "農協の自動車の供給高",
        "readerLabel": "農協の自動車の供給高"
      },
      {
        "rankingKey": "ja-average-retirement-allowance",
        "title": "農協職員の平均退職金",
        "readerLabel": "農協職員の平均退職金"
      },
      {
        "rankingKey": "ja-beef-cattle-sales-value",
        "title": "農協の肉用牛の販売取扱高",
        "readerLabel": "農協の肉用牛の販売取扱高"
      }
    ]
  },
  "agricultural-income-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "agricultural-output",
        "title": "農業産出額",
        "readerLabel": "農業産出額"
      },
      {
        "rankingKey": "agricultural-output-per-employed-person",
        "title": "就業者1人当たり農業産出額",
        "readerLabel": "就業者1人当たり農業産出額",
        "subtitle": "農業就業者"
      },
      {
        "rankingKey": "land-productivity-per-ha",
        "title": "土地生産性",
        "readerLabel": "土地生産性",
        "subtitle": "耕地面積1ヘクタール当たり"
      }
    ]
  },
  "agricultural-price-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "brown-rice-farm-gate-price",
        "title": "うるち玄米の農家の販売価格",
        "readerLabel": "うるち玄米の農家の販売価格"
      },
      {
        "rankingKey": "cabbage-farm-gate-price",
        "title": "キャベツの農家の販売価格",
        "readerLabel": "キャベツの農家の販売価格"
      },
      {
        "rankingKey": "chinese-cabbage-farm-gate-price",
        "title": "はくさいの農家の販売価格",
        "readerLabel": "はくさいの農家の販売価格"
      }
    ]
  },
  "agricultural-research-institute-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "agri-environment-researcher-count",
        "title": "農業の環境を専門とする研究者数",
        "readerLabel": "農業の環境を専門とする研究者数"
      },
      {
        "rankingKey": "agri-machinery-researcher-count",
        "title": "農業機械を専門とする研究者数",
        "readerLabel": "農業機械を専門とする研究者数"
      },
      {
        "rankingKey": "agri-researcher-count",
        "title": "農林水産の公設試験場の研究職員数",
        "readerLabel": "農林水産の公設試験場の研究職員数"
      }
    ]
  },
  "agricultural-structure-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "agricultural-worker-average-age-individual-farm",
        "title": "農業に従事する世帯員の平均年齢",
        "readerLabel": "農業に従事する世帯員の平均年齢"
      },
      {
        "rankingKey": "full-time-farm-worker-average-age",
        "title": "農業専従者の平均年齢",
        "readerLabel": "農業専従者の平均年齢"
      },
      {
        "rankingKey": "orchard-area-per-farm-entity",
        "title": "1経営体当たりの樹園地の面積",
        "readerLabel": "1経営体当たりの樹園地の面積"
      }
    ]
  },
  "agriculture-forestry-census": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "agricultural-farm-count",
        "title": "農家数",
        "readerLabel": "農家数"
      },
      {
        "rankingKey": "agricultural-employment-population",
        "title": "農業就業人口",
        "readerLabel": "農業就業人口"
      },
      {
        "rankingKey": "abandoned-cultivated-land-area",
        "title": "耕地放棄面積",
        "readerLabel": "耕地放棄面積"
      }
    ]
  },
  "agriculture-management-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "total-farm-household-income",
        "title": "農家総所得",
        "readerLabel": "農家総所得",
        "subtitle": "調査対象の農家1戸当たりの平均"
      },
      {
        "rankingKey": "agricultural-income-ratio",
        "title": "農業所得割合",
        "readerLabel": "農業所得割合"
      },
      {
        "rankingKey": "average-propensity-to-consume-of-farm-households",
        "title": "農家世帯の平均消費性向",
        "readerLabel": "農家世帯の平均消費性向"
      }
    ]
  },
  "air-pollutant-emission-survey": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "agriculture-forestry-fishery-nitrogen-oxide-emissions",
        "title": "農林漁業から出る窒素酸化物の量",
        "readerLabel": "農林漁業から出る窒素酸化物の量"
      },
      {
        "rankingKey": "bathhouse-nitrogen-oxide-emissions",
        "title": "浴場業から出る窒素酸化物の量",
        "readerLabel": "浴場業から出る窒素酸化物の量"
      },
      {
        "rankingKey": "bathhouse-soot-dust-emissions",
        "title": "浴場業から出るばいじんの量",
        "readerLabel": "浴場業から出るばいじんの量"
      }
    ]
  },
  "air-pollution-control-law-status": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "smoke-emission-facility-count",
        "title": "ばい煙発生施設数",
        "readerLabel": "ばい煙発生施設数"
      },
      {
        "rankingKey": "general-dust-emission-facility-count",
        "title": "一般粉じん発生施設数",
        "readerLabel": "一般粉じん発生施設数"
      },
      {
        "rankingKey": "asbestos-removal-work-notification-count",
        "title": "アスベスト（石綿）の除去などの作業の届出件数",
        "readerLabel": "アスベスト（石綿）の除去などの作業の届出件数"
      }
    ]
  },
  "area-survey": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "area-ratio-of-total",
        "title": "面積割合",
        "readerLabel": "面積割合"
      },
      {
        "rankingKey": "habitable-area-ratio",
        "title": "可住地面積割合",
        "readerLabel": "可住地面積割合"
      },
      {
        "rankingKey": "habitable-area",
        "title": "可住地面積",
        "readerLabel": "可住地面積"
      }
    ]
  },
  "basic-survey-business-activities": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "companies-50plus-count",
        "title": "従業者50人以上の企業の数",
        "readerLabel": "従業者50人以上の企業の数",
        "subtitle": "本社がある県で数える"
      },
      {
        "rankingKey": "companies-50plus-net-assets",
        "title": "従業者50人以上の企業の純資産額",
        "readerLabel": "従業者50人以上の企業の純資産額",
        "subtitle": "本社がある県で数える"
      },
      {
        "rankingKey": "companies-50plus-net-profit",
        "title": "従業者50人以上の企業の純利益",
        "readerLabel": "従業者50人以上の企業の純利益",
        "subtitle": "本社がある県で数える"
      }
    ]
  },
  "boj-statistics": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "bank-loan-balance",
        "title": "国内銀行貸出残高",
        "readerLabel": "国内銀行貸出残高"
      },
      {
        "rankingKey": "bank-personal-deposit",
        "title": "国内銀行個人預金残高",
        "readerLabel": "国内銀行個人預金残高"
      },
      {
        "rankingKey": "deposit-balance",
        "title": "預貯金残高",
        "readerLabel": "預貯金残高",
        "subtitle": "総額"
      }
    ]
  },
  "broadcast-reception-contract-statistics": {
    "categoryKey": "ict",
    "representatives": [
      {
        "rankingKey": "satellite-broadcast-reception-contracts",
        "title": "衛星放送受信契約数",
        "readerLabel": "衛星放送受信契約数"
      },
      {
        "rankingKey": "broadcast-reception-contracts",
        "title": "テレビ放送受信契約数",
        "readerLabel": "テレビ放送受信契約数"
      }
    ]
  },
  "building-demolition-statistics": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "housing-loss-count",
        "title": "滅失住宅戸数",
        "readerLabel": "滅失住宅戸数"
      },
      {
        "rankingKey": "housing-demolition-count",
        "title": "除却住宅戸数",
        "readerLabel": "除却住宅戸数"
      },
      {
        "rankingKey": "disaster-housing-loss-count",
        "title": "災害住宅戸数",
        "readerLabel": "災害住宅戸数"
      }
    ]
  },
  "buried-cultural-property-statistics": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "buried-cultural-property-specialist-count",
        "title": "埋蔵文化財専門職員数",
        "readerLabel": "埋蔵文化財専門職員数",
        "subtitle": "2025年5月1日・県と市町村等の合計"
      }
    ]
  },
  "care-service-facility-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "nursing-home-count-per-100k-65plus",
        "title": "老人ホーム数",
        "readerLabel": "老人ホーム数",
        "subtitle": "65歳以上人口10万人当たり"
      },
      {
        "rankingKey": "nursing-home-capacity-per-1000-65plus",
        "title": "老人ホーム定員数",
        "readerLabel": "老人ホーム定員数",
        "subtitle": "65歳以上人口千人当たり"
      },
      {
        "rankingKey": "nursing-home-staff-per-100k-65plus",
        "title": "老人ホーム従事者数",
        "readerLabel": "老人ホーム従事者数",
        "subtitle": "65歳以上人口10万人当たり"
      }
    ]
  },
  "census": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "unmarried-ratio-male-40-44",
        "title": "未婚者割合",
        "readerLabel": "未婚者割合",
        "subtitle": "男性 40〜44歳"
      },
      {
        "rankingKey": "single-person-household-ratio",
        "title": "単独世帯割合",
        "readerLabel": "単独世帯割合"
      },
      {
        "rankingKey": "single-person-household-old-population-ratio",
        "title": "65歳以上世帯員の単独世帯の割合",
        "readerLabel": "65歳以上世帯員の単独世帯の割合"
      }
    ]
  },
  "certified-farmer-status": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "certified-agri-cooperative-corporation-farm-count",
        "title": "認定農業者のうち農事組合法人の数",
        "readerLabel": "認定農業者のうち農事組合法人の数"
      },
      {
        "rankingKey": "certified-agri-corporation-count",
        "title": "認定農業者のうち法人の数",
        "readerLabel": "認定農業者のうち法人の数"
      },
      {
        "rankingKey": "certified-farmer-beef-cattle-count",
        "title": "肉用牛中心の認定農業者の数",
        "readerLabel": "肉用牛中心の認定農業者の数"
      }
    ]
  },
  "childcare-related-status-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "childcare-applicants",
        "title": "保育所等利用申込者数",
        "readerLabel": "保育所等利用申込者数",
        "subtitle": "4月1日時点・利用中の児童を含む"
      },
      {
        "rankingKey": "nursery-waiting-children-count",
        "title": "保育所等利用待機児童数",
        "readerLabel": "保育所等利用待機児童数"
      }
    ]
  },
  "city-planning-survey": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "urban-planning-area",
        "title": "都市計画区域指定面積",
        "readerLabel": "都市計画区域指定面積"
      },
      {
        "rankingKey": "residential-area-ratio",
        "title": "住居専用地域面積比率",
        "readerLabel": "住居専用地域面積比率"
      },
      {
        "rankingKey": "commercial-and-neighborhood-commercial-area-ratio",
        "title": "商業・近隣商業地域面積比率",
        "readerLabel": "商業・近隣商業地域面積比率"
      }
    ]
  },
  "closed-school-facility-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "public-school-closures-cumulative",
        "title": "公立学校の廃校発生延べ数",
        "readerLabel": "公立学校の廃校発生延べ数",
        "subtitle": "2004〜2023年度累計"
      }
    ]
  },
  "commercial-dynamics-survey": {
    "categoryKey": "commercial",
    "representatives": [
      {
        "rankingKey": "convenience-store-count-commercial",
        "title": "コンビニエンスストア店舗数",
        "readerLabel": "コンビニエンスストア店舗数"
      },
      {
        "rankingKey": "convenience-store-sales",
        "title": "コンビニエンスストア販売額",
        "readerLabel": "コンビニエンスストア販売額",
        "subtitle": "年間販売額"
      },
      {
        "rankingKey": "convenience-store-sales-monthly",
        "title": "コンビニエンスストア販売額（都道府県別・年計）",
        "readerLabel": "コンビニの年間販売額",
        "subtitle": "月次"
      }
    ]
  },
  "commercial-statistics": {
    "categoryKey": "commercial",
    "representatives": [
      {
        "rankingKey": "book-magazine-retail-annual-sales",
        "title": "書籍・雑誌小売業年間商品販売額",
        "readerLabel": "書籍・雑誌小売業年間商品販売額",
        "subtitle": "総額"
      },
      {
        "rankingKey": "goods-inventory-wholesale-retail",
        "title": "商品手持額",
        "readerLabel": "商品手持額"
      },
      {
        "rankingKey": "retail-goods-inventory-amount",
        "title": "小売業商品手持額",
        "readerLabel": "小売業商品手持額"
      }
    ]
  },
  "communications-usage-trend-survey": {
    "categoryKey": "ict",
    "representatives": [
      {
        "rankingKey": "email-use-internet-user-rate",
        "title": "ネットで電子メールを使う人の割合",
        "readerLabel": "ネットで電子メールを使う人の割合"
      },
      {
        "rankingKey": "fax-household-ownership-rate",
        "title": "FAXを持つ世帯の割合",
        "readerLabel": "FAXを持つ世帯の割合"
      },
      {
        "rankingKey": "fixed-phone-household-ownership-rate",
        "title": "固定電話を持つ世帯の割合",
        "readerLabel": "固定電話を持つ世帯の割合"
      }
    ]
  },
  "community-farming-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "community-farming-contracted-work-area",
        "title": "集落営農が農作業を請け負う面積",
        "readerLabel": "集落営農が農作業を請け負う面積"
      },
      {
        "rankingKey": "community-farming-cooperative-corporation-count",
        "title": "農事組合法人の集落営農の数",
        "readerLabel": "農事組合法人の集落営農の数"
      },
      {
        "rankingKey": "community-farming-corporation-count",
        "title": "法人の集落営農の数",
        "readerLabel": "法人の集落営農の数"
      }
    ]
  },
  "comprehensive-construction-statistics": {
    "categoryKey": "construction",
    "representatives": [
      {
        "rankingKey": "building-work-started-value",
        "title": "着工した建物の工事の工事費",
        "readerLabel": "着工した建物の工事の工事費"
      },
      {
        "rankingKey": "civil-engineering-work-started-value",
        "title": "着工した土木工事の工事費",
        "readerLabel": "着工した土木工事の工事費"
      },
      {
        "rankingKey": "construction-work-started-value",
        "title": "着工した建設工事の工事費",
        "readerLabel": "着工した建設工事の工事費"
      }
    ]
  },
  "comprehensive-living-conditions-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "complainant-count",
        "title": "有訴者率",
        "readerLabel": "有訴者率",
        "subtitle": "総数"
      },
      {
        "rankingKey": "outpatient-count",
        "title": "通院者率",
        "readerLabel": "通院者率",
        "subtitle": "社会・人口統計体系"
      },
      {
        "rankingKey": "k6-score10plus-estimated-persons-12plus",
        "title": "K6が10点以上の推計人数（12歳以上）",
        "readerLabel": "K6が10点以上の推計人数（12歳以上）"
      }
    ]
  },
  "construction-orders-statistics": {
    "categoryKey": "construction",
    "representatives": [
      {
        "rankingKey": "public-construction-contract-amount",
        "title": "公共工事の請負契約額",
        "readerLabel": "公共工事の請負契約額",
        "subtitle": "施工都道府県別・1件500万円以上"
      },
      {
        "rankingKey": "public-construction-contract-count",
        "title": "公共工事の請負契約件数",
        "readerLabel": "公共工事の請負契約件数",
        "subtitle": "施工都道府県別・1件500万円以上"
      },
      {
        "rankingKey": "building-works-contractor-count",
        "title": "建築工事業の建設業者数",
        "readerLabel": "建築工事業の建設業者数"
      }
    ]
  },
  "construction-work-statistics": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "construction-industry-count",
        "title": "建設業者数",
        "readerLabel": "建設業者数"
      },
      {
        "rankingKey": "prime-contractor-completed-construction",
        "title": "元請完成工事高",
        "readerLabel": "元請完成工事高",
        "subtitle": "総額"
      },
      {
        "rankingKey": "prime-contractor-completed-construction-public",
        "title": "元請完成工事高",
        "readerLabel": "元請完成工事高",
        "subtitle": "公共工事"
      }
    ]
  },
  "corporate-land-building-survey": {
    "categoryKey": "construction",
    "representatives": [
      {
        "rankingKey": "corporate-building-owner-count",
        "title": "建物を所有する法人の数",
        "readerLabel": "建物を所有する法人の数"
      },
      {
        "rankingKey": "corporate-farmland-owner-count",
        "title": "事業用の農地を所有する法人の数",
        "readerLabel": "事業用の農地を所有する法人の数"
      },
      {
        "rankingKey": "corporate-forest-owner-count",
        "title": "事業用の林地を所有する法人の数",
        "readerLabel": "事業用の林地を所有する法人の数"
      }
    ]
  },
  "cpi-annual": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "cpi-change-rate-total",
        "title": "消費者物価指数変化率",
        "readerLabel": "消費者物価指数変化率",
        "subtitle": "総合"
      },
      {
        "rankingKey": "cpi-change-rate-food",
        "title": "消費者物価指数変化率",
        "readerLabel": "消費者物価指数変化率",
        "subtitle": "食料"
      },
      {
        "rankingKey": "cpi-change-rate-utilities",
        "title": "消費者物価指数変化率",
        "readerLabel": "消費者物価指数変化率",
        "subtitle": "光熱・水道"
      }
    ]
  },
  "crop-mutual-aid-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "rice-mutual-aid-insured-amount",
        "title": "水稲共済の補償の限度額",
        "readerLabel": "水稲共済の補償の限度額"
      },
      {
        "rankingKey": "rice-mutual-aid-insured-area",
        "title": "水稲共済に加入する田の面積",
        "readerLabel": "水稲共済に加入する田の面積"
      },
      {
        "rankingKey": "rice-mutual-aid-insured-farm-count",
        "title": "水稲共済に加入する農家の数",
        "readerLabel": "水稲共済に加入する農家の数"
      }
    ]
  },
  "crop-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "rice-cultivated-area",
        "title": "水稲作付面積",
        "readerLabel": "水稲作付面積",
        "subtitle": "水稲（子実用）の作付面積"
      },
      {
        "rankingKey": "rice-harvest-volume",
        "title": "水稲収穫量",
        "readerLabel": "水稲収穫量",
        "subtitle": "水稲（子実用）の収穫量"
      },
      {
        "rankingKey": "rice-yield-per-10a",
        "title": "水稲10a当たり収量",
        "readerLabel": "水稲10a当たり収量",
        "subtitle": "水稲の10aあたり収穫量"
      }
    ]
  },
  "cultural-property-designation-counts": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "historic-site-scenic-natural-monument-count",
        "title": "史跡・名勝・天然記念物の件数",
        "readerLabel": "史跡・名勝・天然記念物の件数",
        "subtitle": "国指定・特別を含む"
      },
      {
        "rankingKey": "important-cultural-property-count",
        "title": "重要文化財の件数",
        "readerLabel": "重要文化財の件数",
        "subtitle": "国宝を含む・美術工芸品と建造物"
      },
      {
        "rankingKey": "national-treasure-count",
        "title": "国宝の件数",
        "readerLabel": "国宝の件数",
        "subtitle": "美術工芸品と建造物"
      }
    ]
  },
  "deposit-statistics": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "deposit-money-acceptance-count",
        "title": "供託金の受け入れ件数",
        "readerLabel": "供託金の受け入れ件数"
      }
    ]
  },
  "doctorless-district-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "doctorless-district-count",
        "title": "無医地区の数",
        "readerLabel": "無医地区の数",
        "subtitle": "2025年10月"
      }
    ]
  },
  "dv-consultation-report": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "domestic-violence-consultations-per-100k",
        "title": "配偶者暴力相談支援センターの相談件数",
        "readerLabel": "配偶者暴力相談支援センターの相談件数",
        "subtitle": "人口10万人当たり"
      },
      {
        "rankingKey": "domestic-violence-consultations",
        "title": "配偶者暴力相談支援センターの相談件数",
        "readerLabel": "配偶者暴力相談支援センターの相談件数",
        "subtitle": "年度間"
      }
    ]
  },
  "economic-census-activity": {
    "categoryKey": "commercial",
    "representatives": [
      {
        "rankingKey": "annual-sales-amount",
        "title": "商業年間商品販売額",
        "readerLabel": "商業年間商品販売額",
        "subtitle": "総額"
      },
      {
        "rankingKey": "manufacturing-employees",
        "title": "製造業従業者数",
        "readerLabel": "製造業従業者数"
      },
      {
        "rankingKey": "convenience-store-count-per-100k",
        "title": "コンビニエンスストア数",
        "readerLabel": "コンビニエンスストア数",
        "subtitle": "人口10万人当たり"
      }
    ]
  },
  "economic-census-basic": {
    "categoryKey": "miningindustry",
    "representatives": [
      {
        "rankingKey": "number-of-establishments-economic-census-basic-survey",
        "title": "事業所数",
        "readerLabel": "事業所数",
        "subtitle": "経済センサス基礎調査"
      },
      {
        "rankingKey": "number-of-establishments-manufacturing",
        "title": "事業所数",
        "readerLabel": "事業所数",
        "subtitle": "製造業"
      },
      {
        "rankingKey": "number-of-establishments-information-communication",
        "title": "事業所数",
        "readerLabel": "事業所数",
        "subtitle": "情報通信業"
      }
    ]
  },
  "economic-structure-survey": {
    "categoryKey": "miningindustry",
    "representatives": [
      {
        "rankingKey": "manufacturing-shipment-amount",
        "title": "製造品出荷額等",
        "readerLabel": "製造品出荷額等",
        "subtitle": "総額"
      },
      {
        "rankingKey": "manufacturing-industry-added-value",
        "title": "製造業付加価値額",
        "readerLabel": "製造業付加価値額"
      },
      {
        "rankingKey": "annual-sales-amount",
        "title": "商業年間商品販売額",
        "readerLabel": "商業年間商品販売額",
        "subtitle": "総額"
      }
    ]
  },
  "electricity-business-statistics": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "electricity-demand",
        "title": "電力需要量",
        "readerLabel": "電力需要量"
      },
      {
        "rankingKey": "electricity-generation-capacity",
        "title": "発電電力量",
        "readerLabel": "発電電力量"
      },
      {
        "rankingKey": "lighting-electricity-consumption",
        "title": "電灯使用電力量",
        "readerLabel": "電灯使用電力量"
      }
    ]
  },
  "emergency-rescue-status": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "annual-emergency-dispatches-per-1000",
        "title": "年間救急出動件数",
        "readerLabel": "年間救急出動件数",
        "subtitle": "人口千人当たり"
      },
      {
        "rankingKey": "ambulance-hospital-arrival-time",
        "title": "救急搬送 病院収容所要時間",
        "readerLabel": "救急搬送病院収容所要時間"
      },
      {
        "rankingKey": "ambulance-transported-mild",
        "title": "救急搬送人員（軽症）",
        "readerLabel": "救急搬送人員（軽症）",
        "subtitle": "救急自動車・2024年中"
      }
    ]
  },
  "employment-insurance-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "employment-insurance-receipt-rate",
        "title": "雇用保険受給率",
        "readerLabel": "雇用保険受給率",
        "subtitle": "受給実績"
      },
      {
        "rankingKey": "employment-insurance-basic-allowance-recipients",
        "title": "雇用保険基本手当受給者実人員",
        "readerLabel": "雇用保険基本手当受給者実人員"
      },
      {
        "rankingKey": "employment-insurance-insured-count",
        "title": "雇用保険被保険者数",
        "readerLabel": "雇用保険被保険者数"
      }
    ]
  },
  "employment-structure-survey": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "job-change-rate",
        "title": "転職率",
        "readerLabel": "転職率"
      },
      {
        "rankingKey": "side-job-rate",
        "title": "副業率",
        "readerLabel": "副業率",
        "subtitle": "有業者のうち副業がある人の割合"
      },
      {
        "rankingKey": "telework-rate",
        "title": "テレワーク実施率",
        "readerLabel": "テレワーク実施率",
        "subtitle": "有業者のうちテレワークを実施した人の割合"
      }
    ]
  },
  "employment-trends-survey": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "new-hire-count",
        "title": "入職者数",
        "readerLabel": "入職者数"
      },
      {
        "rankingKey": "job-separation-count",
        "title": "1年間に離職した人の数",
        "readerLabel": "1年間に離職した人の数",
        "subtitle": "男女計"
      },
      {
        "rankingKey": "large-company-share-of-new-hires",
        "title": "就職・転職した人のうち大企業に入った人の割合",
        "readerLabel": "就職・転職した人のうち大企業に入った人の割合"
      }
    ]
  },
  "establishment-enterprise-census": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "number-of-establishments-establishment-corporate-statistics",
        "title": "事業所数",
        "readerLabel": "事業所数",
        "subtitle": "事業所・企業統計調査"
      },
      {
        "rankingKey": "restaurant-count-per-1000",
        "title": "飲食店数",
        "readerLabel": "飲食店数",
        "subtitle": "人口千人当たり"
      },
      {
        "rankingKey": "tertiary-industry-establishment-ratio-census",
        "title": "第3次産業事業所数構成比",
        "readerLabel": "第3次産業事業所数構成比",
        "subtitle": "経済センサス"
      }
    ]
  },
  "establishment-enterprise-census-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "factory-type-establishment-share",
        "title": "工場・作業所にあたる事業所の割合",
        "readerLabel": "工場・作業所にあたる事業所の割合"
      },
      {
        "rankingKey": "storefront-type-establishment-share",
        "title": "店舗・飲食店にあたる事業所の割合",
        "readerLabel": "店舗・飲食店にあたる事業所の割合"
      },
      {
        "rankingKey": "home-like-establishment-share",
        "title": "住居と見分けがつきにくい事業所の割合",
        "readerLabel": "住居と見分けがつきにくい事業所の割合"
      }
    ]
  },
  "factory-location-survey": {
    "categoryKey": "miningindustry",
    "representatives": [
      {
        "rankingKey": "factory-establishment-count",
        "title": "工場立地件数",
        "readerLabel": "工場立地件数",
        "subtitle": "年間の新規工場立地件数"
      },
      {
        "rankingKey": "factory-industrial-park-rate",
        "title": "工業団地内立地率（都道府県別）",
        "readerLabel": "工業団地内立地率"
      },
      {
        "rankingKey": "factory-location-area-annual",
        "title": "工場立地敷地面積（都道府県別・年次）",
        "readerLabel": "工場立地敷地面積（都道府県別・年次）"
      }
    ]
  },
  "family-register-statistics": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "adoption-dissolution-notification-count",
        "title": "養子離縁の届出件数",
        "readerLabel": "養子離縁の届出件数"
      },
      {
        "rankingKey": "adoption-notification-count",
        "title": "養子縁組の届出件数",
        "readerLabel": "養子縁組の届出件数"
      },
      {
        "rankingKey": "child-acknowledgment-notification-count",
        "title": "認知の届出件数",
        "readerLabel": "認知の届出件数"
      }
    ]
  },
  "farm-road-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "farm-road-average-bridge-length",
        "title": "農道の橋1本の平均の長さ",
        "readerLabel": "農道の橋1本の平均の長さ"
      },
      {
        "rankingKey": "farm-road-average-tunnel-length",
        "title": "農道トンネル1本の平均の長さ",
        "readerLabel": "農道トンネル1本の平均の長さ"
      },
      {
        "rankingKey": "farm-road-bridge-count",
        "title": "農道にかかる橋の数",
        "readerLabel": "農道にかかる橋の数"
      }
    ]
  },
  "farmland-transfer-conversion-report": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "agricultural-land-conversion-area",
        "title": "農地の転用面積",
        "readerLabel": "農地の転用面積"
      }
    ]
  },
  "farmland-transfer-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "dry-field-conversion-area",
        "title": "畑の転用面積",
        "readerLabel": "畑の転用面積"
      },
      {
        "rankingKey": "farmland-act-gratuitous-transfer-area",
        "title": "農地の無償の所有権移転面積",
        "readerLabel": "農地の無償の所有権移転面積"
      },
      {
        "rankingKey": "farmland-act-gratuitous-transfer-count",
        "title": "農地の無償の所有権移転件数",
        "readerLabel": "農地の無償の所有権移転件数"
      }
    ]
  },
  "field-crop-mutual-aid-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "soybean-mutual-aid-insured-area",
        "title": "大豆共済に加入する畑や田の面積",
        "readerLabel": "大豆共済に加入する畑や田の面積"
      },
      {
        "rankingKey": "soybean-mutual-aid-coverage-rate",
        "title": "大豆共済の加入率(面積)",
        "readerLabel": "大豆共済の加入率(面積)"
      },
      {
        "rankingKey": "buckwheat-mutual-aid-insured-area",
        "title": "そばの共済に加入する畑の面積",
        "readerLabel": "そばの共済に加入する畑の面積"
      }
    ]
  },
  "financial-literacy-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "financial-literacy-correct-rate",
        "title": "金融リテラシー調査 正誤問題の正答率",
        "readerLabel": "金融リテラシー調査正誤問題の正答率",
        "subtitle": "25問・18〜79歳"
      }
    ]
  },
  "fire-annual-report": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "building-fire-count-per-100-thousand-people",
        "title": "火災出火件数",
        "readerLabel": "火災出火件数",
        "subtitle": "人口10万人当たり"
      },
      {
        "rankingKey": "building-fire-damage-amount-per-building-fire",
        "title": "建物火災損害額",
        "readerLabel": "建物火災損害額",
        "subtitle": "建物火災1件当たり"
      },
      {
        "rankingKey": "fire-deaths-per-100k",
        "title": "火災死亡者数",
        "readerLabel": "火災死亡者数"
      }
    ]
  },
  "fishery-aquaculture-production": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "fish-catch",
        "title": "漁獲量",
        "readerLabel": "漁獲量"
      },
      {
        "rankingKey": "aquaculture-harvest",
        "title": "養殖収獲量",
        "readerLabel": "養殖収獲量"
      },
      {
        "rankingKey": "fishery-output-value",
        "title": "漁業産出額",
        "readerLabel": "漁業産出額"
      }
    ]
  },
  "fishery-census": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "fishery-workers",
        "title": "漁業就業者数",
        "readerLabel": "漁業就業者数"
      },
      {
        "rankingKey": "seafood-processing-plant-count",
        "title": "水産加工場の数",
        "readerLabel": "水産加工場の数",
        "subtitle": "個人・会社・組合などの合計"
      },
      {
        "rankingKey": "seafood-processing-workers",
        "title": "水産加工場で働く人の数",
        "readerLabel": "水産加工場で働く人の数",
        "subtitle": "従業者"
      }
    ]
  },
  "fishery-cooperative-annual-report": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "fishery-production-cooperative-count",
        "title": "漁業生産組合の数",
        "readerLabel": "漁業生産組合の数"
      },
      {
        "rankingKey": "inland-fishery-cooperative-count",
        "title": "川や湖の漁業協同組合の数",
        "readerLabel": "川や湖の漁業協同組合の数"
      },
      {
        "rankingKey": "coastal-fishery-cooperative-count",
        "title": "沿海の漁業協同組合の数",
        "readerLabel": "沿海の漁業協同組合の数"
      }
    ]
  },
  "fishery-cooperative-staff-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "fishery-cooperative-associate-member-count",
        "title": "漁協の准組合員数",
        "readerLabel": "漁協の准組合員数"
      },
      {
        "rankingKey": "fishery-cooperative-cold-storage-facility-count",
        "title": "漁協の冷凍冷蔵施設の数",
        "readerLabel": "漁協の冷凍冷蔵施設の数"
      },
      {
        "rankingKey": "fishery-cooperative-cold-storage-sales-value",
        "title": "漁協の冷凍・冷蔵事業の販売高",
        "readerLabel": "漁協の冷凍・冷蔵事業の販売高"
      }
    ]
  },
  "fishery-output-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "farmed-shellfish-output-value",
        "title": "貝類の養殖の産出額",
        "readerLabel": "貝類の養殖の産出額"
      },
      {
        "rankingKey": "farmed-wakame-output-value",
        "title": "養殖わかめの産出額",
        "readerLabel": "養殖わかめの産出額"
      },
      {
        "rankingKey": "abalone-fishery-output-value",
        "title": "あわび類の漁業産出額",
        "readerLabel": "あわび類の漁業産出額"
      }
    ]
  },
  "fixed-asset-tax-land-statistics": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "total-assessed-land-area-ratio-residential",
        "title": "評価総地積割合",
        "readerLabel": "評価総地積割合",
        "subtitle": "宅地"
      },
      {
        "rankingKey": "total-assessed-land-area",
        "title": "評価総地積",
        "readerLabel": "評価総地積",
        "subtitle": "課税対象土地"
      },
      {
        "rankingKey": "total-assessed-land-area-ratio-paddy",
        "title": "評価総地積割合",
        "readerLabel": "評価総地積割合",
        "subtitle": "田"
      }
    ]
  },
  "flood-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "flood-damage-total",
        "title": "水害被害額合計",
        "readerLabel": "水害被害額合計"
      },
      {
        "rankingKey": "flood-deaths",
        "title": "水害死者数",
        "readerLabel": "水害死者数"
      },
      {
        "rankingKey": "flood-damage-general-assets",
        "title": "水害一般資産等被害額",
        "readerLabel": "水害一般資産等被害額"
      }
    ]
  },
  "flower-tree-production-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "cut-branch-output-value",
        "title": "切り枝の産出額",
        "readerLabel": "切り枝の産出額"
      },
      {
        "rankingKey": "cut-flower-output-value",
        "title": "切り花の産出額",
        "readerLabel": "切り花の産出額"
      },
      {
        "rankingKey": "cut-foliage-output-value",
        "title": "切り葉の産出額",
        "readerLabel": "切り葉の産出額"
      }
    ]
  },
  "food-poisoning-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "food-poisoning-patients-annual",
        "title": "食中毒患者数",
        "readerLabel": "食中毒患者数"
      },
      {
        "rankingKey": "food-poisoning-incident-count",
        "title": "食中毒の発生件数",
        "readerLabel": "食中毒の発生件数"
      },
      {
        "rankingKey": "food-poisoning-norovirus-patient-count",
        "title": "ノロウイルスによる食中毒の患者数",
        "readerLabel": "ノロウイルスによる食中毒の患者数"
      }
    ]
  },
  "foreign-residents-statistics": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "resident-foreigner-population",
        "title": "在留外国人数",
        "readerLabel": "在留外国人数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "resident-foreigner-china",
        "title": "在留外国人数（中国）",
        "readerLabel": "在留外国人数（中国）",
        "subtitle": "中国出身"
      },
      {
        "rankingKey": "resident-foreigner-asia",
        "title": "在留外国人数（アジア）",
        "readerLabel": "在留外国人数（アジア）",
        "subtitle": "アジア出身"
      }
    ]
  },
  "forest-owners-cooperative-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "forestry-cooperative-associate-member-count",
        "title": "森林組合の准組合員数",
        "readerLabel": "森林組合の准組合員数"
      },
      {
        "rankingKey": "forestry-cooperative-business-revenue",
        "title": "森林組合の事業収益",
        "readerLabel": "森林組合の事業収益"
      },
      {
        "rankingKey": "forestry-cooperative-count",
        "title": "森林組合の数",
        "readerLabel": "森林組合の数"
      }
    ]
  },
  "forest-pest-damage": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "pine-wilt-damage-volume",
        "title": "松くい虫の被害量",
        "readerLabel": "松くい虫の被害量",
        "subtitle": "民有林と国有林の合計"
      },
      {
        "rankingKey": "oak-wilt-damage-volume",
        "title": "ナラ枯れの被害量",
        "readerLabel": "ナラ枯れの被害量",
        "subtitle": "民有林と国有林の合計"
      }
    ]
  },
  "forest-resources-status": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "bamboo-forest-area",
        "title": "竹林の面積",
        "readerLabel": "竹林の面積"
      },
      {
        "rankingKey": "bamboo-forest-share",
        "title": "森林のうち竹林の割合",
        "readerLabel": "森林のうち竹林の割合"
      },
      {
        "rankingKey": "beech-natural-forest-timber-stock",
        "title": "ブナの天然林の蓄積量",
        "readerLabel": "ブナの天然林の蓄積量"
      }
    ]
  },
  "forestry-output-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "forestry-output-value",
        "title": "林業産出額",
        "readerLabel": "林業産出額"
      },
      {
        "rankingKey": "forestry-timber-output-value",
        "title": "木材生産産出額",
        "readerLabel": "木材生産産出額"
      },
      {
        "rankingKey": "forestry-mushroom-output-value",
        "title": "栽培きのこ類産出額",
        "readerLabel": "栽培きのこ類産出額"
      }
    ]
  },
  "forestry-statistics-handbook": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "forest-road-length",
        "title": "林道延長",
        "readerLabel": "林道延長"
      },
      {
        "rankingKey": "artificial-forest-area",
        "title": "人工造林面積",
        "readerLabel": "人工造林面積"
      }
    ]
  },
  "freight-regional-flow-survey": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "jr-freight-shipment",
        "title": "ＪＲ貨物発送量",
        "readerLabel": "ＪＲ貨物発送量",
        "subtitle": "総数"
      },
      {
        "rankingKey": "air-cargo-transport",
        "title": "航空貨物輸送量",
        "readerLabel": "航空貨物輸送量"
      },
      {
        "rankingKey": "jr-freight-shipped-excl-container",
        "title": "ＪＲ貨物発送量",
        "readerLabel": "ＪＲ貨物発送量",
        "subtitle": "コンテナを除く"
      }
    ]
  },
  "fruit-tree-mutual-aid-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "chestnut-mutual-aid-insured-farm-count",
        "title": "くりの果樹共済に加入する農家の数",
        "readerLabel": "くりの果樹共済に加入する農家の数"
      },
      {
        "rankingKey": "chestnut-mutual-aid-payout-amount",
        "title": "くりの果樹共済で支払われた共済金",
        "readerLabel": "くりの果樹共済で支払われた共済金"
      },
      {
        "rankingKey": "peach-mutual-aid-insured-farm-count",
        "title": "ももの果樹共済に加入する農家の数",
        "readerLabel": "ももの果樹共済に加入する農家の数"
      }
    ]
  },
  "fruit-vegetable-wholesale-market-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "cabbage-wholesale-market-shipment-volume",
        "title": "キャベツの市場出荷量",
        "readerLabel": "キャベツの市場出荷量",
        "subtitle": "主な消費地の市場向け"
      },
      {
        "rankingKey": "carrot-wholesale-market-shipment-volume",
        "title": "にんじんの市場出荷量",
        "readerLabel": "にんじんの市場出荷量",
        "subtitle": "主な消費地の市場向け"
      },
      {
        "rankingKey": "chinese-cabbage-wholesale-market-shipment-volume",
        "title": "はくさいの市場出荷量",
        "readerLabel": "はくさいの市場出荷量",
        "subtitle": "主な消費地の市場向け"
      }
    ]
  },
  "gas-business-production-survey": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "community-gas-supply-group-count",
        "title": "簡易ガスを供給する団地などの数",
        "readerLabel": "簡易ガスを供給する団地などの数"
      },
      {
        "rankingKey": "community-gas-supply-point-count",
        "title": "簡易ガスの供給先の数",
        "readerLabel": "簡易ガスの供給先の数"
      },
      {
        "rankingKey": "community-gas-sales-volume",
        "title": "簡易ガスの販売量",
        "readerLabel": "簡易ガスの販売量"
      }
    ]
  },
  "gas-business-statistics": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "city-gas-supply-area-household-ratio",
        "title": "都市ガス供給区域内世帯比率",
        "readerLabel": "都市ガス供給区域内世帯比率"
      },
      {
        "rankingKey": "city-gas-sales-volume",
        "title": "都市ガス販売量",
        "readerLabel": "都市ガス販売量"
      },
      {
        "rankingKey": "city-gas-supply-area-households",
        "title": "都市ガス供給区域内世帯数",
        "readerLabel": "都市ガス供給区域内世帯数"
      }
    ]
  },
  "greenhouse-mutual-aid-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "greenhouse-insurance-loss-ratio",
        "title": "園芸施設共済の補償額に対する支払額の割合",
        "readerLabel": "園芸施設共済の補償額に対する支払額の割合"
      },
      {
        "rankingKey": "greenhouse-insurance-area",
        "title": "園芸施設共済に加入した施設の面積",
        "readerLabel": "園芸施設共済に加入した施設の面積"
      },
      {
        "rankingKey": "greenhouse-insurance-coverage-amount",
        "title": "園芸施設共済の補償額",
        "readerLabel": "園芸施設共済の補償額"
      }
    ]
  },
  "health-admin-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "nurses-per-100k-population",
        "title": "人口10万対看護師数",
        "readerLabel": "人口10万対看護師数"
      },
      {
        "rankingKey": "pharmacy-count-per-100k",
        "title": "人口10万人あたり薬局数",
        "readerLabel": "人口10万人あたり薬局数"
      },
      {
        "rankingKey": "barber-beauty-salon-count",
        "title": "理容・美容所数",
        "readerLabel": "理容・美容所数",
        "subtitle": "総数"
      }
    ]
  },
  "health-insurance-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "govt-health-insurance-visit-expense-insured-per-person",
        "title": "政府管掌健康保険受診金額",
        "readerLabel": "政府管掌健康保険受診金額",
        "subtitle": "被保険者1人当たり"
      },
      {
        "rankingKey": "govt-health-insurance-visit-expense-dependents-per-person",
        "title": "政府管掌健康保険受診金額",
        "readerLabel": "政府管掌健康保険受診金額",
        "subtitle": "被扶養者1人当たり"
      }
    ]
  },
  "health-insurance-society-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "japan-health-insurance-society-medical-expense-insured-per-person",
        "title": "全国保険協会管掌健康保険医療費",
        "readerLabel": "全国保険協会管掌健康保険医療費",
        "subtitle": "被保険者1人当たり"
      },
      {
        "rankingKey": "japan-health-insurance-society-medical-expense-dependents-per-person",
        "title": "全国保険協会管掌健康保険医療費",
        "readerLabel": "全国保険協会管掌健康保険医療費",
        "subtitle": "被扶養者1人当たり"
      },
      {
        "rankingKey": "japan-health-insurance-society-visit-rate-insured-per-1000",
        "title": "全国保険協会管掌健康保険受診率",
        "readerLabel": "全国保険協会管掌健康保険受診率",
        "subtitle": "被保険者千人当たり"
      }
    ]
  },
  "high-school-graduate-employment-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "high-school-graduate-job-placement-rate",
        "title": "高校卒業者の就職率",
        "readerLabel": "高校卒業者の就職率",
        "subtitle": "就職を希望した人のうち"
      },
      {
        "rankingKey": "high-school-job-offer-rate-december",
        "title": "高校生の12月末の就職内定率",
        "readerLabel": "高校生の12月末の就職内定率",
        "subtitle": "男女計"
      },
      {
        "rankingKey": "high-school-job-seeker-rate",
        "title": "高校卒業予定者のうち就職を希望する人の割合",
        "readerLabel": "高校卒業予定者のうち就職を希望する人の割合"
      }
    ]
  },
  "hilly-area-direct-payment-report": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "hilly-area-direct-payment-area",
        "title": "中山間地域の直接支払の交付面積",
        "readerLabel": "中山間地域の直接支払の交付面積",
        "subtitle": "協定にもとづく農用地"
      },
      {
        "rankingKey": "hilly-area-direct-payment-amount",
        "title": "中山間地域の直接支払の交付金額",
        "readerLabel": "中山間地域の直接支払の交付金額"
      }
    ]
  },
  "home-visit-nursing-expense-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "home-visit-nursing-medical-insurance-user-count",
        "title": "医療保険で訪問看護を使う人の数",
        "readerLabel": "医療保険で訪問看護を使う人の数",
        "subtitle": "訪問看護ステーションの利用者"
      }
    ]
  },
  "hospital-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "hospital-bed-count",
        "title": "病院病床数",
        "readerLabel": "病院病床数",
        "subtitle": "6月末現在・全病床"
      },
      {
        "rankingKey": "bed-utilization-rate",
        "title": "病床利用率",
        "readerLabel": "病床利用率",
        "subtitle": "病院の全病床の利用率"
      },
      {
        "rankingKey": "average-length-of-stay",
        "title": "平均在院日数",
        "readerLabel": "平均在院日数",
        "subtitle": "病院の入院患者の平均在院日数"
      }
    ]
  },
  "household-land-statistics": {
    "categoryKey": "construction",
    "representatives": [
      {
        "rankingKey": "household-average-land-asset-value",
        "title": "1世帯当たりの土地資産額",
        "readerLabel": "1世帯当たりの土地資産額"
      },
      {
        "rankingKey": "household-factory-warehouse-site-area",
        "title": "世帯が持つ工場・倉庫の敷地面積",
        "readerLabel": "世帯が持つ工場・倉庫の敷地面積"
      },
      {
        "rankingKey": "household-farmland-asset-value",
        "title": "世帯が持つ農地の資産額",
        "readerLabel": "世帯が持つ農地の資産額"
      }
    ]
  },
  "housing-finance-user-survey": {
    "categoryKey": "construction",
    "representatives": [
      {
        "rankingKey": "housing-site-value-per-3-3m2",
        "title": "住宅敷地価額",
        "readerLabel": "住宅敷地価額",
        "subtitle": "公庫貸付分、3.3m2当たり"
      }
    ]
  },
  "housing-land-survey": {
    "categoryKey": "construction",
    "representatives": [
      {
        "rankingKey": "owner-occupied-housing-ratio",
        "title": "持ち家比率",
        "readerLabel": "持ち家比率"
      },
      {
        "rankingKey": "vacant-housing-rate",
        "title": "空き家率",
        "readerLabel": "空き家率",
        "subtitle": "総住宅数に占める空き家の割合"
      },
      {
        "rankingKey": "floor-area-per-dwelling-owner",
        "title": "持ち家住宅の延べ面積",
        "readerLabel": "持ち家住宅の延べ面積",
        "subtitle": "1住宅当たり"
      }
    ]
  },
  "housing-starts-statistics": {
    "categoryKey": "construction",
    "representatives": [
      {
        "rankingKey": "new-housing-starts",
        "title": "着工新設住宅戸数",
        "readerLabel": "着工新設住宅戸数"
      },
      {
        "rankingKey": "new-owner-occupied-starts",
        "title": "着工新設持家数",
        "readerLabel": "着工新設持家数"
      },
      {
        "rankingKey": "new-rental-starts",
        "title": "着工新設貸家数",
        "readerLabel": "着工新設貸家数",
        "subtitle": "総数"
      }
    ]
  },
  "human-rights-violation-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "disability-discrimination-human-rights-consultation-count",
        "title": "障害者差別の人権相談件数",
        "readerLabel": "障害者差別の人権相談件数"
      },
      {
        "rankingKey": "discrimination-human-rights-consultation-count",
        "title": "差別に関する人権相談件数",
        "readerLabel": "差別に関する人権相談件数"
      },
      {
        "rankingKey": "domestic-violence-human-rights-consultation-count",
        "title": "家族間の暴力の人権相談件数",
        "readerLabel": "家族間の暴力の人権相談件数"
      }
    ]
  },
  "immigration-control-statistics": {
    "categoryKey": "international",
    "representatives": [
      {
        "rankingKey": "japanese-overseas-departures",
        "title": "海外渡航した日本人の数",
        "readerLabel": "海外渡航した日本人の数",
        "subtitle": "全年齢"
      },
      {
        "rankingKey": "japanese-overseas-departures-female",
        "title": "海外渡航した日本人女性の数",
        "readerLabel": "海外渡航した日本人女性の数"
      },
      {
        "rankingKey": "japanese-overseas-departures-male",
        "title": "海外渡航した日本人男性の数",
        "readerLabel": "海外渡航した日本人男性の数"
      }
    ]
  },
  "inbound-consumption-survey": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "inbound-visitors-by-destination",
        "title": "訪日外国人の都道府県別訪問者数",
        "readerLabel": "訪日外国人の都道府県別訪問者数",
        "subtitle": "2025年・全目的・一般客"
      },
      {
        "rankingKey": "inbound-travel-consumption-by-destination",
        "title": "訪日外国人旅行者の県内消費額",
        "readerLabel": "訪日外国人旅行者の県内消費額",
        "subtitle": "全目的・宿泊と日帰り"
      },
      {
        "rankingKey": "inbound-visit-sample-by-destination",
        "title": "訪日外国人の県別訪問回答数",
        "readerLabel": "訪日外国人の県別訪問回答数",
        "subtitle": "2025年・全目的・一般客"
      }
    ]
  },
  "industrial-production-statistics": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "cosmetics-production-value",
        "title": "化粧品の生産額",
        "readerLabel": "化粧品の生産額"
      },
      {
        "rankingKey": "asphalt-sales-volume-refiners",
        "title": "アスファルトの販売量",
        "readerLabel": "アスファルトの販売量",
        "subtitle": "石油元売りの販売分"
      },
      {
        "rankingKey": "diesel-oil-sales-volume-refiners",
        "title": "軽油の販売量",
        "readerLabel": "軽油の販売量",
        "subtitle": "石油元売りの販売分"
      }
    ]
  },
  "industrial-statistics": {
    "categoryKey": "miningindustry",
    "representatives": [
      {
        "rankingKey": "industrial-water-usage",
        "title": "工業用水量",
        "readerLabel": "工業用水量",
        "subtitle": "総数"
      },
      {
        "rankingKey": "industrial-water-volume-freshwater",
        "title": "工業用水量",
        "readerLabel": "工業用水量",
        "subtitle": "淡水"
      },
      {
        "rankingKey": "industrial-water-volume-seawater",
        "title": "工業用水量",
        "readerLabel": "工業用水量",
        "subtitle": "海水"
      }
    ]
  },
  "industrial-waste-survey": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "concentrated-sludge-volume",
        "title": "下水などの処理で出た濃縮汚泥の量",
        "readerLabel": "下水などの処理で出た濃縮汚泥の量"
      },
      {
        "rankingKey": "beef-cattle-carcass-weight",
        "title": "肉用牛の死体の量",
        "readerLabel": "肉用牛の死体の量"
      },
      {
        "rankingKey": "beef-cattle-manure-output",
        "title": "肉用牛のふん尿の排出量",
        "readerLabel": "肉用牛のふん尿の排出量"
      }
    ]
  },
  "information-communications-industry-survey": {
    "categoryKey": "ict",
    "representatives": [
      {
        "rankingKey": "advertising-production-company-headquarters-count",
        "title": "広告制作業の本社企業数",
        "readerLabel": "広告制作業の本社企業数"
      },
      {
        "rankingKey": "cable-broadcasting-company-headquarters-count",
        "title": "有線放送業の本社企業数",
        "readerLabel": "有線放送業の本社企業数"
      },
      {
        "rankingKey": "commercial-broadcasting-headquartered-company-count",
        "title": "民間放送業の本社企業数",
        "readerLabel": "民間放送業の本社企業数"
      }
    ]
  },
  "insurance-rate-org-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "auto-liability-insurance-amount-received-per-payment",
        "title": "自動車損害賠償責任保険受取保険金額",
        "readerLabel": "自動車損害賠償責任保険受取保険金額",
        "subtitle": "支払件数1件当たり"
      },
      {
        "rankingKey": "fire-insurance-amount-received-per-contract",
        "title": "火災保険受取保険金額",
        "readerLabel": "火災保険受取保険金額",
        "subtitle": "保有契約1件当たり"
      },
      {
        "rankingKey": "private-auto-insurance-penetration-rate-person",
        "title": "任意自動車保険普及率",
        "readerLabel": "任意自動車保険普及率",
        "subtitle": "対人賠償"
      }
    ]
  },
  "japan-post-statistics": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "post-office-count",
        "title": "郵便局数",
        "readerLabel": "郵便局数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "mail-items-handled",
        "title": "郵便物引受数",
        "readerLabel": "郵便物引受数"
      },
      {
        "rankingKey": "postal-savings-balance",
        "title": "郵便貯金残高",
        "readerLabel": "郵便貯金残高",
        "subtitle": "総額"
      }
    ]
  },
  "japanese-language-instruction-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "students-requiring-japanese-instruction",
        "title": "日本語指導が必要な児童生徒数",
        "readerLabel": "日本語指導が必要な児童生徒数",
        "subtitle": "外国籍・日本国籍の合計（公立学校）"
      },
      {
        "rankingKey": "japanese-instruction-students-elementary",
        "title": "日本語の指導が必要な小学生数",
        "readerLabel": "日本語の指導が必要な小学生数"
      },
      {
        "rankingKey": "japanese-instruction-students-portuguese-speaking",
        "title": "日本語の指導が必要なポルトガル語を母語とする児童生徒数",
        "readerLabel": "日本語の指導が必要なポルトガル語を母語とする児童生徒数"
      }
    ]
  },
  "job-placement-statistics": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "active-job-opening-ratio",
        "title": "有効求人倍率",
        "readerLabel": "有効求人倍率"
      },
      {
        "rankingKey": "employment-rate",
        "title": "就職率",
        "readerLabel": "就職率"
      },
      {
        "rankingKey": "fulfillment-rate",
        "title": "充足率",
        "readerLabel": "充足率"
      }
    ]
  },
  "junior-high-athletics-membership-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "junior-high-club-per100-soccer",
        "title": "中学部活動 100人あたり部員数",
        "readerLabel": "中学部活動100人あたり部員数",
        "subtitle": "サッカー部"
      },
      {
        "rankingKey": "junior-high-club-per100-baseball-soft",
        "title": "中学部活動 100人あたり部員数",
        "readerLabel": "中学部活動100人あたり部員数",
        "subtitle": "野球部(軟式)"
      },
      {
        "rankingKey": "junior-high-club-per100-table-tennis",
        "title": "中学部活動 100人あたり部員数",
        "readerLabel": "中学部活動100人あたり部員数",
        "subtitle": "卓球部"
      }
    ]
  },
  "kakei-chousa": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "natto-consumption-expenditure",
        "title": "納豆消費支出額",
        "readerLabel": "納豆への支出"
      },
      {
        "rankingKey": "rice-consumption-quantity",
        "title": "米消費量",
        "readerLabel": "米消費量"
      },
      {
        "rankingKey": "green-tea-consumption-quantity",
        "title": "緑茶消費量",
        "readerLabel": "緑茶消費量"
      }
    ]
  },
  "labor-dispute-statistics": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "labor-dispute-count",
        "title": "労働争議件数",
        "readerLabel": "労働争議件数"
      },
      {
        "rankingKey": "labor-dispute-participants-count",
        "title": "争議行為参加人員",
        "readerLabel": "争議行為参加人員"
      },
      {
        "rankingKey": "labor-dispute-lost-working-days",
        "title": "労働損失日数",
        "readerLabel": "労働損失日数"
      }
    ]
  },
  "labor-market-annual": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "active-job-opening-ratio",
        "title": "有効求人倍率",
        "readerLabel": "有効求人倍率"
      },
      {
        "rankingKey": "fulfillment-rate",
        "title": "充足率",
        "readerLabel": "充足率"
      },
      {
        "rankingKey": "employment-rate",
        "title": "就職率",
        "readerLabel": "就職率"
      }
    ]
  },
  "labor-union-basic-survey": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "labor-union-count",
        "title": "労働組合数",
        "readerLabel": "労働組合数"
      },
      {
        "rankingKey": "labor-union-member-count",
        "title": "労働組合員数",
        "readerLabel": "労働組合員数"
      }
    ]
  },
  "late-elderly-medical-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "late-elderly-medical-expense-per-insured",
        "title": "後期高齢者医療費",
        "readerLabel": "後期高齢者医療費",
        "subtitle": "被保険者1人当たり"
      },
      {
        "rankingKey": "late-stage-elderly-insured-count",
        "title": "後期高齢者医療被保険者数",
        "readerLabel": "後期高齢者医療被保険者数"
      },
      {
        "rankingKey": "late-stage-elderly-medical-expenses",
        "title": "後期高齢者医療費",
        "readerLabel": "後期高齢者医療費",
        "subtitle": "総数"
      }
    ]
  },
  "late-elderly-medical-insured-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "late-elderly-insurance-premium-per-person",
        "title": "後期高齢者医療の1人当たり保険料",
        "readerLabel": "後期高齢者医療の1人当たり保険料",
        "subtitle": "年額"
      },
      {
        "rankingKey": "late-elderly-income-per-insured",
        "title": "後期高齢者医療の加入者1人当たりの所得",
        "readerLabel": "後期高齢者医療の加入者1人当たりの所得"
      },
      {
        "rankingKey": "late-elderly-no-income-rate",
        "title": "所得がない後期高齢者の割合",
        "readerLabel": "所得がない後期高齢者の割合"
      }
    ]
  },
  "life-insurance-business-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "private-life-insurance-amount-per-contract",
        "title": "民間生命保険保険金額",
        "readerLabel": "民間生命保険保険金額",
        "subtitle": "1契約当たり"
      },
      {
        "rankingKey": "private-life-insurance-contracts",
        "title": "民間生命保険保有契約件数",
        "readerLabel": "民間生命保険保有契約件数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "private-life-insurance-in-force-amount-individual",
        "title": "民間生命保険保有契約保険金額",
        "readerLabel": "民間生命保険保有契約保険金額",
        "subtitle": "個人契約分"
      }
    ]
  },
  "life-tables": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "life-expectancy-at-birth-female",
        "title": "平均余命",
        "readerLabel": "平均余命",
        "subtitle": "0歳・女"
      },
      {
        "rankingKey": "life-expectancy-at-birth-male",
        "title": "平均余命",
        "readerLabel": "平均余命",
        "subtitle": "0歳・男"
      },
      {
        "rankingKey": "average-life-expectancy-female-65",
        "title": "平均余命",
        "readerLabel": "平均余命",
        "subtitle": "女性 65歳時点"
      }
    ]
  },
  "livestock-distribution-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "hen-egg-production",
        "title": "鶏卵の生産量",
        "readerLabel": "鶏卵の生産量",
        "subtitle": "年計"
      },
      {
        "rankingKey": "pig-slaughter-count",
        "title": "豚のと畜頭数",
        "readerLabel": "豚のと畜頭数",
        "subtitle": "年計"
      },
      {
        "rankingKey": "cattle-slaughter-count",
        "title": "牛のと畜頭数",
        "readerLabel": "牛のと畜頭数"
      }
    ]
  },
  "livestock-mutual-aid-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "beef-breeding-bull-insured-count",
        "title": "共済に入った肉牛の種雄牛の頭数",
        "readerLabel": "共済に入った肉牛の種雄牛の頭数"
      },
      {
        "rankingKey": "breeding-stallion-insured-count",
        "title": "共済に入った種雄馬の頭数",
        "readerLabel": "共済に入った種雄馬の頭数"
      },
      {
        "rankingKey": "livestock-mutual-aid-beef-cattle-insured-head-count",
        "title": "家畜共済に加入した肉用牛の頭数",
        "readerLabel": "家畜共済に加入した肉用牛の頭数"
      }
    ]
  },
  "livestock-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "dairy-cattle-count",
        "title": "乳用牛飼養頭数",
        "readerLabel": "乳用牛飼養頭数",
        "subtitle": "乳用牛（めす）の飼養頭数合計"
      },
      {
        "rankingKey": "beef-cattle-count",
        "title": "肉用牛飼養頭数",
        "readerLabel": "肉用牛飼養頭数",
        "subtitle": "肉用目的の牛の合計・肉用種と乳用種を含む"
      },
      {
        "rankingKey": "pig-count",
        "title": "豚飼養頭数",
        "readerLabel": "豚飼養頭数",
        "subtitle": "子取り用めす・種おす・肥育豚等の合計"
      }
    ]
  },
  "local-consumer-administration-status-survey": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "consumer-consultation-accepted-cases",
        "title": "消費生活相談受付件数",
        "readerLabel": "消費生活相談受付件数"
      }
    ]
  },
  "local-cultural-administration-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "prefectural-cultural-property-protection-expenditure",
        "title": "都道府県の文化財保護経費",
        "readerLabel": "都道府県の文化財保護経費",
        "subtitle": "2024年度決算・国庫財源込み"
      }
    ]
  },
  "local-education-expense-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "elementary-school-education-cost-per-student",
        "title": "小学校教育費",
        "readerLabel": "小学校教育費",
        "subtitle": "児童1人当たり"
      },
      {
        "rankingKey": "junior-high-school-education-cost-per-student",
        "title": "中学校教育費",
        "readerLabel": "中学校教育費",
        "subtitle": "生徒1人当たり"
      },
      {
        "rankingKey": "high-school-education-cost-fulltime-per-student",
        "title": "高等学校教育費",
        "readerLabel": "高等学校教育費",
        "subtitle": "生徒1人当たり"
      }
    ]
  },
  "local-election-results": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "voter-turnout-governor",
        "title": "都道府県知事選挙投票率",
        "readerLabel": "都道府県知事選挙投票率"
      },
      {
        "rankingKey": "voter-turnout-pref-assembly",
        "title": "都道府県議会議員選挙投票率",
        "readerLabel": "都道府県議会議員選挙投票率"
      },
      {
        "rankingKey": "voter-turnout-mayor",
        "title": "市区町村長選挙投票率",
        "readerLabel": "市区町村長選挙投票率"
      }
    ]
  },
  "local-election-statistics": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "prefectural-assembly-members",
        "title": "都道府県議会議員数",
        "readerLabel": "都道府県議会議員数"
      },
      {
        "rankingKey": "city-ward-assembly-members",
        "title": "市区議会議員数",
        "readerLabel": "市区議会議員数"
      }
    ]
  },
  "local-finance": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "fiscal-strength-index-prefecture",
        "title": "財政力指数",
        "readerLabel": "自治体の財政力",
        "subtitle": "都道府県財政"
      },
      {
        "rankingKey": "current-balance-ratio",
        "title": "経常収支比率",
        "readerLabel": "経常収支比率",
        "subtitle": "都道府県財政"
      },
      {
        "rankingKey": "real-public-debt-service-ratio",
        "title": "実質公債費比率",
        "readerLabel": "実質公債費比率",
        "subtitle": "都道府県財政"
      }
    ]
  },
  "local-gov-staffing-survey": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "prefectural-general-administration-staff",
        "title": "一般行政部門職員数",
        "readerLabel": "一般行政部門職員数",
        "subtitle": "都道府県"
      },
      {
        "rankingKey": "municipal-general-administration-staff",
        "title": "一般行政部門職員数",
        "readerLabel": "一般行政部門職員数",
        "subtitle": "市町村"
      },
      {
        "rankingKey": "education-department-staff",
        "title": "教育部門職員数",
        "readerLabel": "教育部門職員数"
      }
    ]
  },
  "local-government-code": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "town-and-village-count",
        "title": "町村数",
        "readerLabel": "町村数"
      },
      {
        "rankingKey": "city-and-ward-count",
        "title": "市区数",
        "readerLabel": "市区数"
      },
      {
        "rankingKey": "municipality-count",
        "title": "市町村数",
        "readerLabel": "市町村数"
      }
    ]
  },
  "local-government-gender-equality-policy-status": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "prefectural-assembly-female-share",
        "title": "都道府県議会議員に占める女性の割合",
        "readerLabel": "都道府県議会議員に占める女性の割合"
      },
      {
        "rankingKey": "prefectural-manager-female-share",
        "title": "都道府県の管理職に占める女性の割合",
        "readerLabel": "都道府県の管理職に占める女性の割合"
      }
    ]
  },
  "local-public-employee-salary": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "avg-salary-all-prefecture",
        "title": "全職種 平均給与月額",
        "readerLabel": "全職種平均給与月額"
      },
      {
        "rankingKey": "avg-salary-admin-prefecture",
        "title": "一般行政職 平均給与月額",
        "readerLabel": "一般行政職平均給与月額"
      },
      {
        "rankingKey": "bonus-admin-prefecture",
        "title": "一般行政職 期末・勤勉手当（ボーナス）",
        "readerLabel": "一般行政職期末・勤勉手当（ボーナス）"
      }
    ]
  },
  "local-public-enterprise-accounts-survey": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "public-water-pipe-aging-rate",
        "title": "水道管路の経年化率",
        "readerLabel": "水道管路の経年化率",
        "subtitle": "地方公営企業・法適用水道（上水道・簡易水道・用水供給）"
      },
      {
        "rankingKey": "public-water-pipe-renewal-rate",
        "title": "水道管路の更新率",
        "readerLabel": "水道管路の更新率",
        "subtitle": "地方公営企業・法適用水道（上水道・簡易水道・用水供給）"
      },
      {
        "rankingKey": "public-water-pipe-length",
        "title": "水道管路の総延長",
        "readerLabel": "水道管路の総延長",
        "subtitle": "地方公営企業・法適用水道（上水道・簡易水道・用水供給）"
      }
    ]
  },
  "local-tax": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "per-taxpayer-taxable-income",
        "title": "課税対象所得",
        "readerLabel": "課税対象所得",
        "subtitle": "所得割の納税義務者1人当たり"
      },
      {
        "rankingKey": "taxpayer-ratio-per-pref-resident",
        "title": "納税義務者割合",
        "readerLabel": "納税義務者割合",
        "subtitle": "人口100人当たり"
      },
      {
        "rankingKey": "taxpayer-count-income",
        "title": "納税義務者数",
        "readerLabel": "納税義務者数",
        "subtitle": "所得割"
      }
    ]
  },
  "long-term-care-insurance-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "long-term-care-certified-persons",
        "title": "要支援・要介護認定者数",
        "readerLabel": "要支援・要介護認定者数"
      },
      {
        "rankingKey": "nursing-care-insurance-benefit",
        "title": "介護保険給付費用額",
        "readerLabel": "介護保険給付費用額"
      },
      {
        "rankingKey": "long-term-care-insurance-benefit-amount",
        "title": "介護保険給付",
        "readerLabel": "介護保険給付",
        "subtitle": "支給額"
      }
    ]
  },
  "marine-products-distribution-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "bonito-flakes-production",
        "title": "かつおのけずり節の生産量",
        "readerLabel": "かつおのけずり節の生産量"
      },
      {
        "rankingKey": "frozen-mackerel-production",
        "title": "冷凍さばの生産量",
        "readerLabel": "冷凍さばの生産量"
      },
      {
        "rankingKey": "frozen-sardine-production",
        "title": "冷凍いわしの生産量",
        "readerLabel": "冷凍いわしの生産量"
      }
    ]
  },
  "meat-inspection-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "dead-livestock-facility-count",
        "title": "死んだ家畜を処理する施設の数",
        "readerLabel": "死んだ家畜を処理する施設の数"
      },
      {
        "rankingKey": "meat-seller-notified-count",
        "title": "届け出をした食肉販売業者の数",
        "readerLabel": "届け出をした食肉販売業者の数"
      },
      {
        "rankingKey": "poultry-hygiene-manager-count",
        "title": "食鳥処理場の衛生管理者の数",
        "readerLabel": "食鳥処理場の衛生管理者の数"
      }
    ]
  },
  "medical-benefit-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "late-stage-elderly-dental-medical-cost",
        "title": "後期高齢者医療の歯科医療費の総額",
        "readerLabel": "後期高齢者医療の歯科医療費の総額"
      },
      {
        "rankingKey": "late-stage-elderly-inpatient-medical-cost",
        "title": "後期高齢者医療の入院医療費の総額",
        "readerLabel": "後期高齢者医療の入院医療費の総額"
      },
      {
        "rankingKey": "national-health-insurance-total-medical-cost",
        "title": "市町村の国民健康保険の医療費の総額",
        "readerLabel": "市町村の国民健康保険の医療費の総額"
      }
    ]
  },
  "medical-expenditure-trend": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "dental-medical-expense",
        "title": "歯科の医療費",
        "readerLabel": "歯科の医療費"
      },
      {
        "rankingKey": "home-visit-nursing-medical-expense",
        "title": "訪問看護の医療費",
        "readerLabel": "訪問看護の医療費"
      },
      {
        "rankingKey": "medical-expense-growth-rate",
        "title": "医療費の前年度からの伸び率",
        "readerLabel": "医療費の前年度からの伸び率"
      }
    ]
  },
  "medical-facility-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "general-hospital-count",
        "title": "一般病院数",
        "readerLabel": "一般病院数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "general-hospital-bed-count",
        "title": "一般病院病床数",
        "readerLabel": "一般病院病床数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "general-hospital-avg-length-of-stay",
        "title": "一般病院平均在院日数",
        "readerLabel": "一般病院平均在院日数"
      }
    ]
  },
  "milk-dairy-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "raw-milk-production",
        "title": "生乳生産量",
        "readerLabel": "生乳生産量",
        "subtitle": "年間の生乳生産量（出荷・未出荷を含む）"
      },
      {
        "rankingKey": "bottled-milk-share",
        "title": "牛乳のうちびん入りで作る割合",
        "readerLabel": "牛乳のうちびん入りで作る割合"
      },
      {
        "rankingKey": "dairy-plant-count",
        "title": "牛乳・乳製品の工場の数",
        "readerLabel": "牛乳・乳製品の工場の数"
      }
    ]
  },
  "minimum-wage": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "minimum-wage-by-region",
        "title": "地域別最低賃金",
        "readerLabel": "地域別最低賃金"
      }
    ]
  },
  "mlit-ksj": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "railway-station-count",
        "title": "鉄道駅数",
        "readerLabel": "鉄道駅数"
      },
      {
        "rankingKey": "railway-passengers",
        "title": "鉄道駅 乗降客数",
        "readerLabel": "鉄道駅乗降客数"
      },
      {
        "rankingKey": "airport-count",
        "title": "空港数",
        "readerLabel": "空港数"
      }
    ]
  },
  "monthly-labour-survey": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "monthly-working-days",
        "title": "労働日数",
        "readerLabel": "労働日数",
        "subtitle": "男女計"
      },
      {
        "rankingKey": "small-establishment-monthly-cash-earnings",
        "title": "従業員1〜4人の事業所の月給",
        "readerLabel": "従業員1〜4人の事業所の月給",
        "subtitle": "男女計"
      },
      {
        "rankingKey": "small-establishment-annual-special-pay",
        "title": "従業員1〜4人の事業所の賞与",
        "readerLabel": "従業員1〜4人の事業所の賞与",
        "subtitle": "男女計"
      }
    ]
  },
  "motor-vehicle-fuel-consumption-survey": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "vehicle-diesel-consumption",
        "title": "自動車が使う軽油の量",
        "readerLabel": "自動車が使う軽油の量"
      },
      {
        "rankingKey": "vehicle-distance-all",
        "title": "自動車の走行距離の合計",
        "readerLabel": "自動車の走行距離の合計"
      },
      {
        "rankingKey": "vehicle-distance-bus",
        "title": "バスの走行距離の合計",
        "readerLabel": "バスの走行距離の合計"
      }
    ]
  },
  "motor-vehicle-transport-statistics": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "hire-taxi-operators",
        "title": "ハイヤー・タクシー事業者",
        "readerLabel": "ハイヤー・タクシー事業者"
      },
      {
        "rankingKey": "bus-operators",
        "title": "バス事業者",
        "readerLabel": "バス事業者"
      },
      {
        "rankingKey": "general-warehouse-annual-inbound",
        "title": "普通営業倉庫年間入庫量",
        "readerLabel": "普通営業倉庫年間入庫量"
      }
    ]
  },
  "motor-vehicle-transport-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "bus-passenger-transport-persons-commercial",
        "title": "旅客輸送人員",
        "readerLabel": "旅客輸送人員",
        "subtitle": "営業用・バス"
      },
      {
        "rankingKey": "passenger-car-transport-persons-commercial",
        "title": "旅客輸送人員",
        "readerLabel": "旅客輸送人員",
        "subtitle": "営業用・乗用車"
      }
    ]
  },
  "municipal-settlement-survey": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "per-capita-inhabitant-tax-pref-municipal",
        "title": "住民税",
        "readerLabel": "住民税",
        "subtitle": "都道府県・市町村財政合計・人口1人当たり"
      },
      {
        "rankingKey": "per-child-public-elementary-school-expenditure-pref-municipal",
        "title": "公立小学校費",
        "readerLabel": "公立小学校費",
        "subtitle": "都道府県・市町村財政合計"
      },
      {
        "rankingKey": "per-capita-fixed-asset-tax-pref-municipal",
        "title": "固定資産税",
        "readerLabel": "固定資産税",
        "subtitle": "都道府県・市町村財政合計・人口1人当たり"
      }
    ]
  },
  "national-accounts": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "corporate-sector-land-asset-value",
        "title": "法人企業が持つ民有地の資産額",
        "readerLabel": "法人企業が持つ民有地の資産額"
      },
      {
        "rankingKey": "household-sector-land-asset-value",
        "title": "家計が持つ民有地の資産額",
        "readerLabel": "家計が持つ民有地の資産額"
      },
      {
        "rankingKey": "farmland-asset-value",
        "title": "耕地の資産額（民有地）",
        "readerLabel": "耕地の資産額（民有地）"
      }
    ]
  },
  "national-cancer-registry": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "new-cancer-incidence-count",
        "title": "新たに診断されたがんの罹患数",
        "readerLabel": "新たに診断されたがんの罹患数"
      }
    ]
  },
  "national-child-fitness-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "elementary5-fitness-score-male",
        "title": "小学5年男子の体力合計点",
        "readerLabel": "小学5年男子の体力合計点",
        "subtitle": "公立・指定都市込み・有効標本の平均"
      },
      {
        "rankingKey": "elementary5-fitness-score-female",
        "title": "小学5年女子の体力合計点",
        "readerLabel": "小学5年女子の体力合計点",
        "subtitle": "公立・指定都市込み・有効標本の平均"
      },
      {
        "rankingKey": "elementary5-weekly-exercise-420min-rate-male",
        "title": "小学5年男子の週420分以上運動割合",
        "readerLabel": "小学5年男子の週420分以上運動割合",
        "subtitle": "公立・体育授業を除く・有効回答者"
      }
    ]
  },
  "national-election-results": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "voter-turnout-house-single",
        "title": "衆議院議員選挙投票率（小選挙区）",
        "readerLabel": "衆議院議員選挙投票率（小選挙区）",
        "subtitle": "小選挙区制"
      },
      {
        "rankingKey": "voter-turnout-council-district",
        "title": "参議院議員選挙投票率（選挙区）",
        "readerLabel": "参議院議員選挙投票率（選挙区）",
        "subtitle": "選挙区制"
      },
      {
        "rankingKey": "voter-turnout-house-proportional",
        "title": "衆議院議員選挙投票率（比例代表）",
        "readerLabel": "衆議院議員選挙投票率（比例代表）",
        "subtitle": "比例代表制"
      }
    ]
  },
  "national-forest-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "national-forest-annual-growth",
        "title": "国有林の木の年間成長量",
        "readerLabel": "国有林の木の年間成長量"
      },
      {
        "rankingKey": "national-forest-growing-stock",
        "title": "国有林にある木の蓄積量",
        "readerLabel": "国有林にある木の蓄積量"
      },
      {
        "rankingKey": "national-forest-land-area",
        "title": "国有林野の面積",
        "readerLabel": "国有林野の面積"
      }
    ]
  },
  "national-health-insurance-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "national-health-insurance-medical-expense-per-person",
        "title": "国民健康保険診療費",
        "readerLabel": "国民健康保険診療費",
        "subtitle": "被保険者1人当たり"
      },
      {
        "rankingKey": "national-health-insurance-visit-rate-per-1000",
        "title": "国民健康保険受診率",
        "readerLabel": "国民健康保険受診率",
        "subtitle": "被保険者千人当たり"
      },
      {
        "rankingKey": "national-health-insurance-enrollees-per-1000",
        "title": "国民健康保険被保険者数",
        "readerLabel": "国民健康保険被保険者数",
        "subtitle": "人口千人当たり"
      }
    ]
  },
  "national-health-insurance-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "national-health-insurance-premium-per-household",
        "title": "1世帯当たりの国民健康保険料",
        "readerLabel": "1世帯当たりの国民健康保険料",
        "subtitle": "医療分と後期高齢者支援金分"
      },
      {
        "rankingKey": "national-health-insurance-premium-per-insured",
        "title": "加入者1人当たりの国民健康保険料",
        "readerLabel": "加入者1人当たりの国民健康保険料",
        "subtitle": "医療分と後期高齢者支援金分"
      },
      {
        "rankingKey": "national-health-insurance-income-per-insured",
        "title": "国民健康保険の加入者1人当たりの所得",
        "readerLabel": "国民健康保険の加入者1人当たりの所得"
      }
    ]
  },
  "national-health-nutrition-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "salt-intake-male-age-adjusted",
        "title": "男性の食塩摂取量（年齢調整値）",
        "readerLabel": "男性の食塩摂取量（年齢調整値）"
      },
      {
        "rankingKey": "vegetable-intake-female-age-adjusted",
        "title": "女性の野菜摂取量（年齢調整値）",
        "readerLabel": "女性の野菜摂取量（年齢調整値）"
      },
      {
        "rankingKey": "daily-steps-male-20to64-age-adjusted",
        "title": "男性の歩数（20〜64歳・年齢調整値）",
        "readerLabel": "男性の歩数（20〜64歳・年齢調整値）"
      }
    ]
  },
  "national-household-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "annual-income-per-household",
        "title": "年間収入",
        "readerLabel": "年間収入",
        "subtitle": "1世帯当たり"
      },
      {
        "rankingKey": "current-savings-balance-multi-person-households",
        "title": "貯蓄現在高",
        "readerLabel": "貯蓄現在高",
        "subtitle": "1世帯当たり・複数人世帯"
      },
      {
        "rankingKey": "financial-debt-balance",
        "title": "金融負債残高",
        "readerLabel": "金融負債残高",
        "subtitle": "二人以上の世帯・1世帯当たり"
      }
    ]
  },
  "national-innovation-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "innovative-enterprise-share",
        "title": "イノベーションを実現した企業の割合",
        "readerLabel": "イノベーションを実現した企業の割合"
      },
      {
        "rankingKey": "product-innovation-enterprise-share",
        "title": "新しい製品・サービスを出した企業の割合",
        "readerLabel": "新しい製品・サービスを出した企業の割合"
      }
    ]
  },
  "national-medical-expenditure": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "national-medical-expense-inpatient",
        "title": "国民医療費",
        "readerLabel": "国民医療費",
        "subtitle": "医科診療・入院"
      },
      {
        "rankingKey": "national-medical-expense-per-person",
        "title": "1人当たりの国民医療費",
        "readerLabel": "1人当たりの国民医療費"
      },
      {
        "rankingKey": "medical-expenses-per-capita",
        "title": "1人当たりの医療費",
        "readerLabel": "1人当たりの医療費"
      }
    ]
  },
  "national-migration-survey": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "u-turn-rate-by-birth-prefecture",
        "title": "Uターン率",
        "readerLabel": "Uターン率",
        "subtitle": "県外で暮らした人のうち、生まれた県に戻った人の割合"
      }
    ]
  },
  "national-price-statistics-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "national-price-regional-difference-index-overall",
        "title": "全国物価地域差指数",
        "readerLabel": "全国物価地域差指数",
        "subtitle": "総合"
      },
      {
        "rankingKey": "national-price-regional-difference-index-housing",
        "title": "全国物価地域差指数",
        "readerLabel": "全国物価地域差指数",
        "subtitle": "住居"
      },
      {
        "rankingKey": "national-price-regional-difference-index-food",
        "title": "全国物価地域差指数",
        "readerLabel": "全国物価地域差指数",
        "subtitle": "食料"
      }
    ]
  },
  "natural-conservation-area-data": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "natural-environment-conservation-area",
        "title": "自然環境保全地域面積",
        "readerLabel": "自然環境保全地域面積"
      }
    ]
  },
  "natural-environment-vegetation-survey": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "vegetation-natural-forest-share",
        "title": "自然林の割合",
        "readerLabel": "自然林の割合",
        "subtitle": "植生自然度9"
      },
      {
        "rankingKey": "vegetation-natural-grassland-share",
        "title": "自然草原と湿原の割合",
        "readerLabel": "自然草原と湿原の割合",
        "subtitle": "植生自然度10"
      },
      {
        "rankingKey": "vegetation-near-natural-secondary-forest-share",
        "title": "自然林に近い二次林の割合",
        "readerLabel": "自然林に近い二次林の割合",
        "subtitle": "植生自然度8"
      }
    ]
  },
  "natural-park-area": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "nature-park-area",
        "title": "自然公園面積",
        "readerLabel": "自然公園面積"
      },
      {
        "rankingKey": "nature-park-area-ratio",
        "title": "自然公園面積割合",
        "readerLabel": "自然公園面積割合"
      },
      {
        "rankingKey": "prefectural-natural-park-count",
        "title": "都道府県立自然公園数",
        "readerLabel": "都道府県立自然公園数"
      }
    ]
  },
  "nature-park-visitor-survey": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "national-quasi-national-park-visits",
        "title": "国立・国定公園利用者数",
        "readerLabel": "国立・国定公園利用者数",
        "subtitle": "都道府県報告の年間延べ利用・県立公園を除く"
      }
    ]
  },
  "nta-annual-statistics": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "alcohol-sales-per-adult-total",
        "title": "成人1人あたり酒類販売(消費)数量",
        "readerLabel": "成人1人あたり酒類販売(消費)数量",
        "subtitle": "酒類計(14区分の合計)"
      },
      {
        "rankingKey": "alcohol-sales-per-adult-sake",
        "title": "成人1人あたり酒類販売(消費)数量",
        "readerLabel": "成人1人あたり酒類販売(消費)数量",
        "subtitle": "清酒"
      },
      {
        "rankingKey": "per-capita-national-tax-collected",
        "title": "国税徴収決定済額",
        "readerLabel": "国税徴収決定済額",
        "subtitle": "人口1人当たり"
      }
    ]
  },
  "nursing-school-enrolment-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "assistant-nurse-capacity-fill-rate",
        "title": "准看護師養成所の定員充足率",
        "readerLabel": "准看護師養成所の定員充足率"
      },
      {
        "rankingKey": "assistant-nurse-entrants",
        "title": "准看護師養成所の入学者数",
        "readerLabel": "准看護師養成所の入学者数"
      },
      {
        "rankingKey": "assistant-nurse-graduate-employment-rate",
        "title": "准看護師養成所の卒業生の就業率",
        "readerLabel": "准看護師養成所の卒業生の就業率"
      }
    ]
  },
  "onsen-usage-status": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "onsen-flow-rate",
        "title": "温泉の湧出量",
        "readerLabel": "温泉の湧出量"
      },
      {
        "rankingKey": "onsen-annual-overnight-guest-count",
        "title": "温泉地の年度延宿泊利用人員",
        "readerLabel": "温泉地の年度延宿泊利用人員"
      },
      {
        "rankingKey": "onsen-source-count",
        "title": "温泉の源泉総数",
        "readerLabel": "温泉の源泉総数"
      }
    ]
  },
  "passenger-regional-flow-survey": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "jr-passenger-transport",
        "title": "ＪＲ輸送人員",
        "readerLabel": "ＪＲ輸送人員"
      },
      {
        "rankingKey": "air-passenger-transport",
        "title": "航空輸送人員",
        "readerLabel": "航空輸送人員"
      },
      {
        "rankingKey": "passenger-ship-transport",
        "title": "旅客船輸送人員",
        "readerLabel": "旅客船輸送人員"
      }
    ]
  },
  "passport-statistics": {
    "categoryKey": "international",
    "representatives": [
      {
        "rankingKey": "passport-issuance-count-age-20s",
        "title": "パスポートの発行数",
        "readerLabel": "パスポートの発行数",
        "subtitle": "20代"
      },
      {
        "rankingKey": "passport-issuance-count-age-30s",
        "title": "パスポートの発行数",
        "readerLabel": "パスポートの発行数",
        "subtitle": "30代"
      },
      {
        "rankingKey": "passport-issuance-count-age-40s",
        "title": "パスポートの発行数",
        "readerLabel": "パスポートの発行数",
        "subtitle": "40代"
      }
    ]
  },
  "patent-administration-annual-report": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "patent-application-count",
        "title": "特許出願件数",
        "readerLabel": "特許出願件数",
        "subtitle": "日本人によるもの・筆頭出願人住所別"
      },
      {
        "rankingKey": "patent-registration-count",
        "title": "特許登録件数",
        "readerLabel": "特許登録件数",
        "subtitle": "日本人によるもの・筆頭出願人住所別"
      },
      {
        "rankingKey": "patent-inventor-count",
        "title": "特許出願の延べ発明者数",
        "readerLabel": "特許出願の延べ発明者数",
        "subtitle": "日本人によるもの・延べ人数"
      }
    ]
  },
  "patient-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "inpatient-rate-per-100k",
        "title": "入院受療率",
        "readerLabel": "入院受療率",
        "subtitle": "人口10万人当たり"
      },
      {
        "rankingKey": "outpatient-rate-per-100k",
        "title": "外来受療率",
        "readerLabel": "外来受療率",
        "subtitle": "人口10万人当たり"
      },
      {
        "rankingKey": "treatment-rate-cancer-inpatient",
        "title": "がん（悪性新生物）の受療率（入院）",
        "readerLabel": "がん（悪性新生物）の受療率（入院）",
        "subtitle": "入院患者の受療率"
      }
    ]
  },
  "pension-insurance-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "national-pension-enrollees-type1-per-1000-20-59",
        "title": "第1号国民年金被保険者数",
        "readerLabel": "第1号国民年金被保険者数",
        "subtitle": "20～59歳人口千人当たり"
      },
      {
        "rankingKey": "national-pension-enrollees-type3-per-1000-20-59",
        "title": "第3号国民年金被保険者数",
        "readerLabel": "第3号国民年金被保険者数",
        "subtitle": "20～59歳人口千人当たり"
      },
      {
        "rankingKey": "national-pension-payment-rate",
        "title": "国民年金保険料納付率",
        "readerLabel": "国民年金保険料納付率"
      }
    ]
  },
  "periodic-health-checkup-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "worker-health-checkup-establishments",
        "title": "定期健康診断を実施した事業場数",
        "readerLabel": "定期健康診断を実施した事業場数"
      },
      {
        "rankingKey": "worker-health-checkup-recipients",
        "title": "職場の定期健康診断の受診者数",
        "readerLabel": "職場の定期健康診断の受診者数"
      },
      {
        "rankingKey": "worker-health-checkup-twice-yearly-establishment-rate",
        "title": "年2回以上の定期健康診断をする事業場の割合",
        "readerLabel": "年2回以上の定期健康診断をする事業場の割合"
      }
    ]
  },
  "petroleum-equipment-survey": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "heavy-oil-tank-truck-count",
        "title": "重油などを運ぶタンクローリーの台数",
        "readerLabel": "重油などを運ぶタンクローリーの台数"
      },
      {
        "rankingKey": "petroleum-tank-truck-count",
        "title": "石油製品を運ぶタンクローリーの台数",
        "readerLabel": "石油製品を運ぶタンクローリーの台数"
      },
      {
        "rankingKey": "lpg-tank-truck-count",
        "title": "LPガスを運ぶタンクローリーの台数",
        "readerLabel": "LPガスを運ぶタンクローリーの台数"
      }
    ]
  },
  "petroleum-sales-statistics": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "gasoline-sales-volume",
        "title": "ガソリン販売量",
        "readerLabel": "ガソリン販売量"
      }
    ]
  },
  "pharmaceutical-production-statistics": {
    "categoryKey": "miningindustry",
    "representatives": [
      {
        "rankingKey": "medical-device-production-value",
        "title": "医療機器の生産金額",
        "readerLabel": "医療機器の生産金額"
      },
      {
        "rankingKey": "pharmaceutical-production-value",
        "title": "医薬品の生産金額",
        "readerLabel": "医薬品の生産金額"
      },
      {
        "rankingKey": "medical-device-factory-count",
        "title": "医療機器の製造所数",
        "readerLabel": "医療機器の製造所数"
      }
    ]
  },
  "physician-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "physicians-in-medical-facilities",
        "title": "医師数",
        "readerLabel": "医師数",
        "subtitle": "医療施設に従事する数"
      },
      {
        "rankingKey": "dentists-in-medical-facilities",
        "title": "歯科医師数",
        "readerLabel": "歯科医師数",
        "subtitle": "医療施設に従事する数"
      },
      {
        "rankingKey": "pharmacist-count",
        "title": "薬剤師数",
        "readerLabel": "薬剤師数"
      }
    ]
  },
  "police-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "criminal-recognition-count",
        "title": "刑法犯認知件数",
        "readerLabel": "刑法犯認知件数",
        "subtitle": "総数（旧統計）"
      },
      {
        "rankingKey": "criminal-arrest-rate",
        "title": "刑法犯検挙率",
        "readerLabel": "刑法犯検挙率"
      },
      {
        "rankingKey": "theft-offenses-recognized",
        "title": "窃盗犯認知件数",
        "readerLabel": "窃盗犯認知件数",
        "subtitle": "総数"
      }
    ]
  },
  "pollution-complaint-survey": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "pollution-complaint-counselor-count",
        "title": "公害苦情相談員の人数",
        "readerLabel": "公害苦情相談員の人数"
      },
      {
        "rankingKey": "pollution-complaints-caused-by-karaoke-count",
        "title": "カラオケが原因の公害苦情の件数",
        "readerLabel": "カラオケが原因の公害苦情の件数"
      },
      {
        "rankingKey": "pollution-complaints-commercial-zone-count",
        "title": "商業地域で起きた公害苦情の件数",
        "readerLabel": "商業地域で起きた公害苦情の件数"
      }
    ]
  },
  "population-estimates": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "total-population",
        "title": "総人口",
        "readerLabel": "人口",
        "subtitle": "総数"
      },
      {
        "rankingKey": "population-growth-rate",
        "title": "人口増減率",
        "readerLabel": "人口増減率"
      },
      {
        "rankingKey": "ratio-65-plus",
        "title": "65歳以上人口割合",
        "readerLabel": "65歳以上人口割合",
        "subtitle": "65歳以上割合"
      }
    ]
  },
  "population-projection": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "future-population",
        "title": "将来推計人口",
        "readerLabel": "将来推計人口",
        "subtitle": "IPSS令和5年推計"
      },
      {
        "rankingKey": "future-population-change-rate-2050",
        "title": "将来人口増減率",
        "readerLabel": "将来人口増減率",
        "subtitle": "2020年→2050年"
      }
    ]
  },
  "population-research": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "standardized-mortality-rate-per-1000",
        "title": "標準化死亡率",
        "readerLabel": "標準化死亡率",
        "subtitle": "人口千人当たり"
      },
      {
        "rankingKey": "standardized-mortality-japanese",
        "title": "標準化死亡率〔日本人〕",
        "readerLabel": "標準化死亡率〔日本人〕"
      }
    ]
  },
  "port-statistics": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "port-cargo-total",
        "title": "海上出入貨物量（港湾統計）",
        "readerLabel": "海上出入貨物量（港湾統計）"
      },
      {
        "rankingKey": "port-cargo-export",
        "title": "輸出貨物量（港湾統計）",
        "readerLabel": "輸出貨物量（港湾統計）"
      },
      {
        "rankingKey": "port-cargo-import",
        "title": "輸入貨物量（港湾統計）",
        "readerLabel": "輸入貨物量（港湾統計）"
      }
    ]
  },
  "poverty-self-reliance-support-status-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "poverty-support-new-consultation-cases",
        "title": "生活困窮者自立支援の新規相談受付件数",
        "readerLabel": "生活困窮者自立支援の新規相談受付件数"
      }
    ]
  },
  "prefectural-accounts": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "total-production-in-the-prefecture",
        "title": "県内総生産額",
        "readerLabel": "県内総生産額",
        "subtitle": "総額"
      },
      {
        "rankingKey": "per-capita-prefectural-income-h27",
        "title": "1人当たり県民所得",
        "readerLabel": "1人当たり県民所得",
        "subtitle": "H27年基準"
      },
      {
        "rankingKey": "gdp-growth-rate-pref-h23",
        "title": "県内総生産額対前年増加率",
        "readerLabel": "県内総生産額対前年増加率",
        "subtitle": "H23年基準"
      }
    ]
  },
  "prefectural-energy-consumption-statistics": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "final-energy-consumption",
        "title": "最終エネルギー消費量",
        "readerLabel": "最終エネルギー消費量"
      },
      {
        "rankingKey": "final-energy-consumption-per-capita",
        "title": "1人当たり最終エネルギー消費量",
        "readerLabel": "1人当たり最終エネルギー消費量"
      },
      {
        "rankingKey": "regional-industry-final-energy-consumption",
        "title": "産業部門の最終エネルギー消費量",
        "readerLabel": "産業部門の最終エネルギー消費量"
      }
    ]
  },
  "prefectural-food-self-sufficiency": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "food-self-sufficiency-rate-calorie",
        "title": "食料自給率（カロリーベース）",
        "readerLabel": "食料自給率（カロリーベース）"
      },
      {
        "rankingKey": "food-self-sufficiency-rate-production",
        "title": "生産額ベースの食料自給率",
        "readerLabel": "生産額ベースの食料自給率"
      }
    ]
  },
  "prefectural-land-price-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "standard-price-change-rate-residential",
        "title": "標準価格対前年平均変動率",
        "readerLabel": "標準価格対前年平均変動率",
        "subtitle": "住宅地"
      },
      {
        "rankingKey": "standard-price-change-rate-commercial",
        "title": "標準価格対前年平均変動率",
        "readerLabel": "標準価格対前年平均変動率",
        "subtitle": "商業地"
      },
      {
        "rankingKey": "standard-price-change-rate-industrial",
        "title": "標準価格対前年平均変動率",
        "readerLabel": "標準価格対前年平均変動率",
        "subtitle": "工業地"
      }
    ]
  },
  "prefectural-settlement-survey": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "fiscal-strength-index-prefecture",
        "title": "財政力指数",
        "readerLabel": "自治体の財政力",
        "subtitle": "都道府県財政"
      },
      {
        "rankingKey": "current-balance-ratio",
        "title": "経常収支比率",
        "readerLabel": "経常収支比率",
        "subtitle": "都道府県財政"
      },
      {
        "rankingKey": "education-expenditure-ratio-pref-finance",
        "title": "教育費割合",
        "readerLabel": "教育費割合",
        "subtitle": "都道府県財政"
      }
    ]
  },
  "producer-rice-stock-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "rice-farm-household-consumption",
        "title": "米農家1戸当たりの米の消費量",
        "readerLabel": "米農家1戸当たりの米の消費量"
      },
      {
        "rankingKey": "rice-farm-household-glutinous-rice-consumption",
        "title": "米農家1戸当たりのもち米の消費量",
        "readerLabel": "米農家1戸当たりのもち米の消費量"
      },
      {
        "rankingKey": "rice-farm-household-glutinous-rice-harvest",
        "title": "米農家1戸当たりのもち米の脱穀量",
        "readerLabel": "米農家1戸当たりのもち米の脱穀量"
      }
    ]
  },
  "prosecution-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "confirmed-fine-person-count",
        "title": "罰金刑が確定した人員",
        "readerLabel": "罰金刑が確定した人員"
      },
      {
        "rankingKey": "confirmed-imprisonment-person-count",
        "title": "懲役刑が確定した人員",
        "readerLabel": "懲役刑が確定した人員"
      },
      {
        "rankingKey": "confirmed-judgment-person-count",
        "title": "刑事裁判の結果が確定した人員",
        "readerLabel": "刑事裁判の結果が確定した人員"
      }
    ]
  },
  "public-assistance-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "persons-on-public-assistance",
        "title": "生活保護被保護実人員",
        "readerLabel": "生活保護被保護実人員",
        "subtitle": "総数"
      },
      {
        "rankingKey": "households-on-public-assistance",
        "title": "生活保護被保護実世帯数",
        "readerLabel": "生活保護被保護実世帯数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "public-assistance-medical-beneficiaries-per-1000",
        "title": "生活保護医療扶助人員",
        "readerLabel": "生活保護医療扶助人員",
        "subtitle": "月平均・人口千人当たり"
      }
    ]
  },
  "public-facilities-status-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "prefectural-public-building-floor-area",
        "title": "都道府県有建物の延面積",
        "readerLabel": "都道府県有建物の延面積",
        "subtitle": "行政財産・普通財産の合計／年度末"
      },
      {
        "rankingKey": "public-elementary-school-pool-installation-rate",
        "title": "公立小学校プール設置率",
        "readerLabel": "公立小学校プール設置率"
      },
      {
        "rankingKey": "public-junior-high-school-pool-installation-rate",
        "title": "公立中学校プール設置率",
        "readerLabel": "公立中学校プール設置率"
      }
    ]
  },
  "public-pension-enrollment-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "public-pension-category2-share",
        "title": "公的年金加入者に占める会社員・公務員の割合",
        "readerLabel": "公的年金加入者に占める会社員・公務員の割合"
      },
      {
        "rankingKey": "public-pension-enrolled-rate-age-60-64",
        "title": "60〜64歳で公的年金に加入している人の割合",
        "readerLabel": "60〜64歳で公的年金に加入している人の割合"
      },
      {
        "rankingKey": "public-pension-recipient-rate-age-65-plus",
        "title": "65歳以上で公的年金を受け取っている人の割合",
        "readerLabel": "65歳以上で公的年金を受け取っている人の割合"
      }
    ]
  },
  "public-works-disaster-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "disaster-affected-person-count",
        "title": "災害で住まいに被害を受けた人の数",
        "readerLabel": "災害で住まいに被害を受けた人の数"
      },
      {
        "rankingKey": "disaster-bridge-restoration-cost",
        "title": "橋の災害復旧工事の金額",
        "readerLabel": "橋の災害復旧工事の金額"
      },
      {
        "rankingKey": "disaster-bridge-restoration-site-count",
        "title": "橋の災害復旧工事の箇所数",
        "readerLabel": "橋の災害復旧工事の箇所数"
      }
    ]
  },
  "regional-child-welfare-business-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "unlicensed-nursery-facility-count",
        "title": "認可外保育施設数",
        "readerLabel": "認可外保育施設数"
      },
      {
        "rankingKey": "unlicensed-nursery-children-count",
        "title": "認可外保育施設利用児童数",
        "readerLabel": "認可外保育施設利用児童数"
      }
    ]
  },
  "regional-health-promotion-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "dental-checkup-persons",
        "title": "歯科健診受診延人員",
        "readerLabel": "歯科健診受診延人員",
        "subtitle": "総数"
      },
      {
        "rankingKey": "dental-guidance-persons",
        "title": "歯科保健指導延人員",
        "readerLabel": "歯科保健指導延人員",
        "subtitle": "総数（別統計）"
      },
      {
        "rankingKey": "health-checkup-recipients",
        "title": "生活習慣病健康診断受診延人員（都道府県別）",
        "readerLabel": "生活習慣病健康診断受診延人員"
      }
    ]
  },
  "regional-vegetable-production-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "arrowhead-tuber-harvest-volume",
        "title": "くわいの収穫量",
        "readerLabel": "くわいの収穫量"
      },
      {
        "rankingKey": "arrowhead-tuber-planted-area",
        "title": "くわいの作付面積",
        "readerLabel": "くわいの作付面積"
      },
      {
        "rankingKey": "arrowhead-tuber-shipment-volume",
        "title": "くわいの出荷量",
        "readerLabel": "くわいの出荷量"
      }
    ]
  },
  "registration-statistics": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "agricultural-cooperative-dissolution-registration-count",
        "title": "農業協同組合の解散登記の件数",
        "readerLabel": "農業協同組合の解散登記の件数"
      },
      {
        "rankingKey": "boundary-determination-application-count",
        "title": "筆界特定の申請件数",
        "readerLabel": "筆界特定の申請件数"
      },
      {
        "rankingKey": "building-demolition-registration-count",
        "title": "建物の滅失登記の件数",
        "readerLabel": "建物の滅失登記の件数"
      }
    ]
  },
  "religious-yearbook": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "christian-believers-count",
        "title": "キリスト教系信者数",
        "readerLabel": "キリスト教系信者数"
      },
      {
        "rankingKey": "buddhist-believers-count",
        "title": "仏教系信者数",
        "readerLabel": "仏教系信者数"
      },
      {
        "rankingKey": "shinto-believers-count",
        "title": "神道系信者数",
        "readerLabel": "神道系信者数"
      }
    ]
  },
  "resident-registry-migration-report": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "moving-in-excess-rate-japanese",
        "title": "転入超過率",
        "readerLabel": "転入超過率",
        "subtitle": "日本人移動者"
      },
      {
        "rankingKey": "moving-in-excess-rate",
        "title": "転入超過率",
        "readerLabel": "転入超過率",
        "subtitle": "外国人移動者を含む"
      },
      {
        "rankingKey": "japanese-movers-in",
        "title": "転入者数",
        "readerLabel": "転入者数",
        "subtitle": "日本人移動者"
      }
    ]
  },
  "resident-registry-population-survey": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "resident-registry-population-total",
        "title": "住民基本台帳の総人口",
        "readerLabel": "住民基本台帳の総人口"
      },
      {
        "rankingKey": "foreign-resident-population",
        "title": "住民基本台帳人口（外国人）",
        "readerLabel": "住民基本台帳人口（外国人）"
      },
      {
        "rankingKey": "resident-registry-households-japanese",
        "title": "住民基本台帳世帯数",
        "readerLabel": "住民基本台帳世帯数",
        "subtitle": "日本人"
      }
    ]
  },
  "retail-price-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "consumer-price-difference-index-overall",
        "title": "消費者物価地域差指数",
        "readerLabel": "消費者物価地域差指数",
        "subtitle": "総合"
      },
      {
        "rankingKey": "consumer-price-difference-index-food",
        "title": "消費者物価地域差指数",
        "readerLabel": "消費者物価地域差指数",
        "subtitle": "食料"
      },
      {
        "rankingKey": "consumer-price-difference-index-housing",
        "title": "消費者物価地域差指数",
        "readerLabel": "消費者物価地域差指数",
        "subtitle": "住居"
      }
    ]
  },
  "retail-price-trend-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "aa-alkaline-battery-price",
        "title": "乾電池の価格",
        "readerLabel": "乾電池の価格",
        "subtitle": "1パック（単3形4個入り）"
      },
      {
        "rankingKey": "adult-sneakers-price",
        "title": "大人用運動靴の価格",
        "readerLabel": "大人用運動靴の価格",
        "subtitle": "1足"
      },
      {
        "rankingKey": "air-freshener-price",
        "title": "芳香・消臭剤の価格",
        "readerLabel": "芳香・消臭剤の価格",
        "subtitle": "1個（400mL入り）"
      }
    ]
  },
  "road-statistics": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "road-total-length-with-expressway",
        "title": "道路実延長（高速道路を含む）",
        "readerLabel": "道路実延長（高速道路を含む）",
        "subtitle": "合計（高速道路を含む）"
      },
      {
        "rankingKey": "municipal-road-paving-rate",
        "title": "市町村道舗装率",
        "readerLabel": "市町村道舗装率"
      },
      {
        "rankingKey": "road-expressway-length",
        "title": "道路実延長（高速道路）",
        "readerLabel": "道路実延長（高速道路）",
        "subtitle": "高速道路のみ"
      }
    ]
  },
  "school-basic-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "elementary-school-count",
        "title": "小学校数",
        "readerLabel": "小学校数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "junior-high-school-advancement-rate",
        "title": "中学校卒業者の進学率",
        "readerLabel": "中学校卒業者の進学率",
        "subtitle": "男女計"
      },
      {
        "rankingKey": "high-school-graduates-job-ratio",
        "title": "高等学校卒業者に占める就職者の割合",
        "readerLabel": "高等学校卒業者に占める就職者の割合"
      }
    ]
  },
  "school-health-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "average-height-primary-school-fifth-grade-male",
        "title": "平均身長",
        "readerLabel": "平均身長",
        "subtitle": "小学5年・男子"
      },
      {
        "rankingKey": "average-weight-primary-school-fifth-grade-female",
        "title": "平均体重",
        "readerLabel": "平均体重",
        "subtitle": "小学5年・女子"
      },
      {
        "rankingKey": "average-height-middle-school-second-grade-male",
        "title": "平均身長",
        "readerLabel": "平均身長",
        "subtitle": "中学2年・男子"
      }
    ]
  },
  "school-ict-environment-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "learning-pc-per-student-elementary",
        "title": "児童生徒一人当たりの学習用PC台数",
        "readerLabel": "児童生徒一人当たりの学習用PC台数",
        "subtitle": "小学校"
      },
      {
        "rankingKey": "large-display-classroom-rate-elementary",
        "title": "普通教室の大型提示装置整備率",
        "readerLabel": "普通教室の大型提示装置整備率",
        "subtitle": "小学校"
      },
      {
        "rankingKey": "digital-textbook-deployment-rate-junior-high",
        "title": "デジタル教科書の整備率",
        "readerLabel": "デジタル教科書の整備率",
        "subtitle": "中学校"
      }
    ]
  },
  "school-lunch-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "junior-high-full-school-lunch-rate",
        "title": "完全給食を受けている中学生の割合",
        "readerLabel": "完全給食を受けている中学生の割合",
        "subtitle": "公立中学校"
      },
      {
        "rankingKey": "school-lunch-monthly-fee-elementary",
        "title": "学校給食費（食材費相当額）の平均月額",
        "readerLabel": "学校給食費（食材費相当額）の平均月額",
        "subtitle": "公立小学校"
      },
      {
        "rankingKey": "elementary-full-school-lunch-rate",
        "title": "完全給食を受けている小学生の割合",
        "readerLabel": "完全給食を受けている小学生の割合",
        "subtitle": "公立小学校"
      }
    ]
  },
  "school-teachers-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "private-high-school-teacher-average-age",
        "title": "私立高校の教員の平均年齢",
        "readerLabel": "私立高校の教員の平均年齢"
      },
      {
        "rankingKey": "private-high-school-teacher-average-monthly-salary",
        "title": "私立高校の教員の平均給料月額",
        "readerLabel": "私立高校の教員の平均給料月額"
      },
      {
        "rankingKey": "private-high-school-teacher-average-years-of-service",
        "title": "私立高校の教員の平均勤務年数",
        "readerLabel": "私立高校の教員の平均勤務年数"
      }
    ]
  },
  "science-technology-research-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "public-research-institute-assistant-count",
        "title": "自治体の研究機関の研究補助者数",
        "readerLabel": "自治体の研究機関の研究補助者数"
      },
      {
        "rankingKey": "public-research-institute-count",
        "title": "自治体が運営する研究機関の数",
        "readerLabel": "自治体が運営する研究機関の数"
      },
      {
        "rankingKey": "public-research-institute-employee-count",
        "title": "自治体の研究機関の従業者数",
        "readerLabel": "自治体の研究機関の従業者数"
      }
    ]
  },
  "service-industry-basic-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "writer-artist-business-establishments",
        "title": "著述・芸術家業の事業所数",
        "readerLabel": "著述・芸術家業の事業所数"
      },
      {
        "rankingKey": "advertising-agency-employees",
        "title": "広告代理業の従業者数",
        "readerLabel": "広告代理業の従業者数"
      },
      {
        "rankingKey": "advertising-agency-establishments",
        "title": "広告代理業の事業所数",
        "readerLabel": "広告代理業の事業所数"
      }
    ]
  },
  "service-industry-dynamics-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "service-industry-sales-total",
        "title": "サービス産業の売上高",
        "readerLabel": "サービス産業の売上高",
        "subtitle": "総数"
      },
      {
        "rankingKey": "service-industry-sales-accommodation-food",
        "title": "サービス産業の売上高",
        "readerLabel": "サービス産業の売上高",
        "subtitle": "宿泊業、飲食サービス業"
      },
      {
        "rankingKey": "service-industry-sales-medical-welfare",
        "title": "サービス産業の売上高",
        "readerLabel": "サービス産業の売上高",
        "subtitle": "医療、福祉"
      }
    ]
  },
  "sewerage-statistics": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "sewerage-penetration-rate-2012on",
        "title": "下水道普及率",
        "readerLabel": "下水道普及率",
        "subtitle": "2012年以降"
      },
      {
        "rankingKey": "sewerage-drainage-population",
        "title": "下水道排水区域人口",
        "readerLabel": "下水道排水区域人口"
      },
      {
        "rankingKey": "flush-toilet-population-ratio",
        "title": "水洗化人口比率",
        "readerLabel": "水洗化人口比率"
      }
    ]
  },
  "sixth-industry-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "sixth-industry-sales-farm-direct-sales-outlets",
        "title": "6次産業農業生産関連事業体年間販売金額",
        "readerLabel": "6次産業農業生産関連事業体年間販売金額",
        "subtitle": "農産物直売所"
      },
      {
        "rankingKey": "sixth-industry-agriculture-sales",
        "title": "6次産業農業生産関連事業体年間販売金額",
        "readerLabel": "6次産業農業生産関連事業体年間販売金額",
        "subtitle": "農産加工"
      },
      {
        "rankingKey": "sixth-industry-entities-farm-direct-sales-outlets",
        "title": "6次産業農業生産関連事業体数",
        "readerLabel": "6次産業農業生産関連事業体数",
        "subtitle": "農産物直売所"
      }
    ]
  },
  "social-education-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "library-count-per-million",
        "title": "図書館数",
        "readerLabel": "図書館数",
        "subtitle": "人口100万人当たり"
      },
      {
        "rankingKey": "library-lending-books",
        "title": "図書館館外貸出冊数",
        "readerLabel": "図書館館外貸出冊数"
      },
      {
        "rankingKey": "art-museum-count",
        "title": "美術博物館数",
        "readerLabel": "美術博物館数"
      }
    ]
  },
  "social-life-basic-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "sports-participation-rate-walking",
        "title": "ウォーキング・軽い体操の行動者率",
        "readerLabel": "ウォーキング・軽い体操をした人の割合"
      },
      {
        "rankingKey": "hobby-participation-rate-reading",
        "title": "趣味としての読書の行動者率",
        "readerLabel": "趣味としての読書をした人の割合"
      },
      {
        "rankingKey": "study-participation-rate-english",
        "title": "英語学習の行動者率",
        "readerLabel": "英語学習をした人の割合"
      }
    ]
  },
  "social-welfare-facility-survey": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "child-welfare-facility-count-per-100k",
        "title": "児童福祉施設等数",
        "readerLabel": "児童福祉施設等数",
        "subtitle": "人口10万人当たり"
      },
      {
        "rankingKey": "nursery-count-per-100k-0-5",
        "title": "保育所等数",
        "readerLabel": "保育所等数",
        "subtitle": "0～5歳人口10万人当たり"
      },
      {
        "rankingKey": "nursing-home-capacity-per-1000-65plus",
        "title": "老人ホーム定員数",
        "readerLabel": "老人ホーム定員数",
        "subtitle": "65歳以上人口千人当たり"
      }
    ]
  },
  "sole-proprietor-survey": {
    "categoryKey": "economy",
    "representatives": [
      {
        "rankingKey": "sole-proprietor-operating-profit",
        "title": "個人企業の営業利益",
        "readerLabel": "個人企業の営業利益",
        "subtitle": "個人企業1企業あたりの年間営業利益"
      },
      {
        "rankingKey": "sole-proprietor-sales-per-worker",
        "title": "個人企業の従業者1人当たり売上高",
        "readerLabel": "個人企業の従業者1人当たり売上高"
      },
      {
        "rankingKey": "sole-proprietor-sales",
        "title": "個人企業の売上高",
        "readerLabel": "個人企業の売上高",
        "subtitle": "個人企業1企業あたりの年間売上高"
      }
    ]
  },
  "special-forest-products-statistics": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "bamboo-production",
        "title": "竹材生産量",
        "readerLabel": "竹材生産量"
      },
      {
        "rankingKey": "charcoal-production",
        "title": "木炭生産量",
        "readerLabel": "木炭生産量"
      },
      {
        "rankingKey": "dried-shiitake-production",
        "title": "乾しいたけの生産量",
        "readerLabel": "乾しいたけの生産量"
      }
    ]
  },
  "special-fruit-production-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "dried-persimmon-production",
        "title": "干し柿の生産量",
        "readerLabel": "干し柿の生産量"
      },
      {
        "rankingKey": "dried-persimmon-raw-fruit-volume",
        "title": "干し柿の加工に回された柿の量",
        "readerLabel": "干し柿の加工に回された柿の量"
      },
      {
        "rankingKey": "dried-persimmon-shipment",
        "title": "干し柿の出荷量",
        "readerLabel": "干し柿の出荷量"
      }
    ]
  },
  "specified-industry-petroleum-consumption": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "designated-industry-large-plant-electricity-consumption",
        "title": "大工場の電力消費量",
        "readerLabel": "大工場の電力消費量",
        "subtitle": "紙・化学・鉄鋼などの指定業種"
      },
      {
        "rankingKey": "designated-industry-large-plant-energy-consumption",
        "title": "大工場のエネルギー消費量",
        "readerLabel": "大工場のエネルギー消費量",
        "subtitle": "紙・化学・鉄鋼などの指定業種"
      },
      {
        "rankingKey": "designated-industry-large-plant-fuel-consumption",
        "title": "大工場の燃料消費量",
        "readerLabel": "大工場の燃料消費量",
        "subtitle": "紙・化学・鉄鋼などの指定業種"
      }
    ]
  },
  "specified-service-industries-survey": {
    "categoryKey": "commercial",
    "representatives": [
      {
        "rankingKey": "private-tutoring-other-lesson-business-employee-count",
        "title": "家庭教師などその他の教室の従業者数",
        "readerLabel": "家庭教師などその他の教室の従業者数"
      },
      {
        "rankingKey": "private-tutoring-other-lesson-business-establishment-count",
        "title": "家庭教師などその他の教室の事業所数",
        "readerLabel": "家庭教師などその他の教室の事業所数"
      },
      {
        "rankingKey": "construction-machine-rental-sales",
        "title": "土木・建設機械のレンタル売上高",
        "readerLabel": "土木・建設機械のレンタル売上高"
      }
    ]
  },
  "sports-facilities-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "athletics-stadium-count-public",
        "title": "陸上競技場数",
        "readerLabel": "陸上競技場数",
        "subtitle": "公共スポーツ施設"
      },
      {
        "rankingKey": "elementary-school-gymnasium-count",
        "title": "小学校体育館設置箇所数",
        "readerLabel": "小学校体育館設置箇所数",
        "subtitle": "公立・私立（国立大学附属学校を除く）"
      },
      {
        "rankingKey": "junior-high-school-gymnasium-count",
        "title": "中学校体育館設置箇所数",
        "readerLabel": "中学校体育館設置箇所数",
        "subtitle": "公立・私立（国立大学附属学校を除く）"
      }
    ]
  },
  "student-guidance-issues-survey": {
    "categoryKey": "educationsports",
    "representatives": [
      {
        "rankingKey": "junior-high-school-long-absence-ratio-nonattendance-over-30days-per-1000",
        "title": "不登校による中学校長期欠席生徒比率",
        "readerLabel": "不登校による中学校長期欠席生徒比率",
        "subtitle": "生徒千人当たり"
      },
      {
        "rankingKey": "elementary-school-long-absence-ratio-nonattendance-over-30days-per-1000",
        "title": "不登校による小学校長期欠席児童比率",
        "readerLabel": "不登校による小学校長期欠席児童比率",
        "subtitle": "児童千人当たり"
      },
      {
        "rankingKey": "bullying-recognized-cases",
        "title": "都道府県別いじめ認知件数等",
        "readerLabel": "都道府県別いじめ認知件数等"
      }
    ]
  },
  "telecommunications-contract-share-quarterly": {
    "categoryKey": "ict",
    "representatives": [
      {
        "rankingKey": "broadband-service-contract-count",
        "title": "ブロードバンドサービス契約数",
        "readerLabel": "ブロードバンドサービス契約数",
        "subtitle": "3.9〜4世代携帯電話アクセスを含む旧系列"
      },
      {
        "rankingKey": "broadband-contract-count-excluding-39-4g",
        "title": "ブロードバンドサービス契約数",
        "readerLabel": "ブロードバンドサービス契約数",
        "subtitle": "3.9〜4世代携帯電話アクセスサービスを除く"
      }
    ]
  },
  "telecommunications-service-contract-report": {
    "categoryKey": "ict",
    "representatives": [
      {
        "rankingKey": "public-phone-count",
        "title": "公衆電話設置台数",
        "readerLabel": "公衆電話設置台数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "telephone-subscription-count",
        "title": "電話加入数",
        "readerLabel": "電話加入数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "residential-telephone-subscription-count-per-1000",
        "title": "住宅用電話加入数",
        "readerLabel": "住宅用電話加入数",
        "subtitle": "人口千人当たり"
      }
    ]
  },
  "traffic-accident-statistics": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "traffic-accident-count",
        "title": "交通事故発生件数",
        "readerLabel": "交通事故発生件数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "traffic-accident-deaths-per-100-accidents",
        "title": "交通事故死者数",
        "readerLabel": "交通事故死者数",
        "subtitle": "交通事故100件当たり"
      },
      {
        "rankingKey": "traffic-accident-injuries",
        "title": "交通事故負傷者数",
        "readerLabel": "交通事故負傷者数",
        "subtitle": "総数"
      }
    ]
  },
  "travel-tourism-consumption-survey": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "domestic-travel-consumption-by-destination",
        "title": "日本人旅行者の県内消費額",
        "readerLabel": "日本人旅行者の県内消費額",
        "subtitle": "全目的・宿泊と日帰り"
      },
      {
        "rankingKey": "domestic-travel-spending-per-visitor-by-destination",
        "title": "日本人旅行者1人の県内消費額",
        "readerLabel": "日本人旅行者1人の県内消費額",
        "subtitle": "1人1回当たり・全目的"
      },
      {
        "rankingKey": "day-trip-domestic-traveler-count-by-destination",
        "title": "国内の日帰り旅行で訪れた延べ人数",
        "readerLabel": "国内の日帰り旅行で訪れた延べ人数"
      }
    ]
  },
  "truck-operator-statistics": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "truck-operators",
        "title": "トラック事業者",
        "readerLabel": "トラック事業者"
      }
    ]
  },
  "urban-park-survey": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "urban-parks-area",
        "title": "都市公園面積",
        "readerLabel": "都市公園面積",
        "subtitle": "総面積"
      },
      {
        "rankingKey": "urban-parks",
        "title": "都市公園数",
        "readerLabel": "都市公園数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "block-park-count",
        "title": "街区公園数",
        "readerLabel": "街区公園数",
        "subtitle": "総数"
      }
    ]
  },
  "vehicle-registration-statistics": {
    "categoryKey": "tourism",
    "representatives": [
      {
        "rankingKey": "number-of-freight-cars",
        "title": "貨物車数",
        "readerLabel": "貨物車数"
      }
    ]
  },
  "vital-statistics": {
    "categoryKey": "population",
    "representatives": [
      {
        "rankingKey": "total-fertility-rate",
        "title": "合計特殊出生率",
        "readerLabel": "合計特殊出生率"
      },
      {
        "rankingKey": "crude-birth-rate",
        "title": "粗出生率",
        "readerLabel": "粗出生率",
        "subtitle": "人口千人当たり"
      },
      {
        "rankingKey": "average-age-of-first-marriage-wife",
        "title": "平均初婚年齢（妻）",
        "readerLabel": "平均初婚年齢（妻）",
        "subtitle": "妻の年齢"
      }
    ]
  },
  "voter-registration-statistics": {
    "categoryKey": "administrativefinancial",
    "representatives": [
      {
        "rankingKey": "voter-list-registrants",
        "title": "選挙人名簿登録者数",
        "readerLabel": "選挙人名簿登録者数"
      }
    ]
  },
  "wage-structure-survey": {
    "categoryKey": "laborwage",
    "representatives": [
      {
        "rankingKey": "carpenter-annual-income",
        "title": "大工の平均年収",
        "readerLabel": "大工の平均年収"
      },
      {
        "rankingKey": "software-engineer-annual-income",
        "title": "ソフトウェア作成者の平均年収",
        "readerLabel": "ソフトウェア作成者の平均年収"
      },
      {
        "rankingKey": "physical-therapist-annual-income",
        "title": "理学療法士等の平均年収",
        "readerLabel": "理学療法士等の平均年収"
      }
    ]
  },
  "waste-management-survey": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "garbage-total-output",
        "title": "ごみ総排出量",
        "readerLabel": "ごみ総排出量",
        "subtitle": "総数"
      },
      {
        "rankingKey": "waste-recycling-rate",
        "title": "ごみのリサイクル率",
        "readerLabel": "ごみのリサイクル率"
      },
      {
        "rankingKey": "garbage-landfill-rate",
        "title": "ごみ埋立率",
        "readerLabel": "ごみ埋立率"
      }
    ]
  },
  "wastewater-treatment-coverage-report": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "sewage-treatment-coverage-rate",
        "title": "汚水処理人口普及率",
        "readerLabel": "汚水処理人口普及率"
      },
      {
        "rankingKey": "sewerage-coverage-rate",
        "title": "下水道処理人口普及率",
        "readerLabel": "下水道処理人口普及率"
      }
    ]
  },
  "water-pollution-control-law-status": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "water-pollution-control-law-facility-count",
        "title": "水質汚濁防止法上の特定事業場数",
        "readerLabel": "水質汚濁防止法上の特定事業場数"
      }
    ]
  },
  "water-pollution-survey": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "bod-pollution-load",
        "title": "BOD汚濁負荷量",
        "readerLabel": "BOD汚濁負荷量",
        "subtitle": "生化学的酸素要求量（BOD）の汚濁負荷量"
      },
      {
        "rankingKey": "cod-pollution-load",
        "title": "COD汚濁負荷量",
        "readerLabel": "COD汚濁負荷量",
        "subtitle": "化学的酸素要求量（COD）の汚濁負荷量"
      },
      {
        "rankingKey": "ss-pollution-load",
        "title": "SS汚濁負荷量",
        "readerLabel": "SS汚濁負荷量"
      }
    ]
  },
  "waterworks-statistics": {
    "categoryKey": "infrastructure",
    "representatives": [
      {
        "rankingKey": "water-supply-population-ratio-2012on",
        "title": "上水道給水人口比率",
        "readerLabel": "上水道給水人口比率",
        "subtitle": "2012年以降"
      },
      {
        "rankingKey": "water-supply-population",
        "title": "上水道給水人口",
        "readerLabel": "上水道給水人口"
      },
      {
        "rankingKey": "water-supply-capacity",
        "title": "上水道施設能力",
        "readerLabel": "上水道施設能力"
      }
    ]
  },
  "weather-statistics": {
    "categoryKey": "landweather",
    "representatives": [
      {
        "rankingKey": "average-temperature",
        "title": "年平均気温",
        "readerLabel": "年平均気温"
      },
      {
        "rankingKey": "annual-precipitation",
        "title": "年間降水量",
        "readerLabel": "年間降水量"
      },
      {
        "rankingKey": "annual-sunshine-duration",
        "title": "年間日照時間",
        "readerLabel": "日照時間"
      }
    ]
  },
  "welfare-admin-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "child-consultation-center-cases",
        "title": "児童相談所受付件数",
        "readerLabel": "児童相談所受付件数",
        "subtitle": "総数"
      },
      {
        "rankingKey": "intellectual-disability-rehabilitation-center-cases",
        "title": "知的障害者更生相談所取扱実人員",
        "readerLabel": "知的障害者更生相談所取扱実人員",
        "subtitle": "総数"
      },
      {
        "rankingKey": "physical-disability-certificates-issued",
        "title": "身体障害者手帳交付数",
        "readerLabel": "身体障害者手帳交付数",
        "subtitle": "総数"
      }
    ]
  },
  "wildlife-resource-use-survey": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "game-meat-utilization",
        "title": "ジビエの利用量",
        "readerLabel": "ジビエの利用量",
        "subtitle": "食肉処理施設"
      },
      {
        "rankingKey": "deer-processed-count",
        "title": "食肉処理施設で解体したシカの頭数",
        "readerLabel": "食肉処理施設で解体したシカの頭数",
        "subtitle": "ジビエ利用"
      },
      {
        "rankingKey": "deer-carcass-intake-weight",
        "title": "食肉処理施設に運び込んだシカの重さ",
        "readerLabel": "食肉処理施設に運び込んだシカの重さ"
      }
    ]
  },
  "wind-power-deployment-statistics": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "wind-power-capacity",
        "title": "風力発電導入量（設備容量）",
        "readerLabel": "風力発電導入量（設備容量）",
        "subtitle": "発電容量"
      },
      {
        "rankingKey": "wind-power-turbine-count",
        "title": "風力発電導入量（設置基数）",
        "readerLabel": "風力発電導入量（設置基数）",
        "subtitle": "風車台数"
      }
    ]
  },
  "wood-supply-demand-report": {
    "categoryKey": "agriculture",
    "representatives": [
      {
        "rankingKey": "roundwood-production-volume",
        "title": "素材生産量",
        "readerLabel": "素材生産量",
        "subtitle": "木材需給報告書・国産材"
      },
      {
        "rankingKey": "roundwood-sugi-production-volume",
        "title": "すぎの素材生産量",
        "readerLabel": "すぎの素材生産量"
      },
      {
        "rankingKey": "sawnwood-shipment-volume",
        "title": "製材品出荷量",
        "readerLabel": "製材品出荷量"
      }
    ]
  },
  "woody-biomass-energy-survey": {
    "categoryKey": "energy",
    "representatives": [
      {
        "rankingKey": "woody-biomass-chip-use",
        "title": "燃料に使った木材チップの量",
        "readerLabel": "燃料に使った木材チップの量",
        "subtitle": "木質バイオマスのエネルギー利用"
      },
      {
        "rankingKey": "construction-waste-fuel-chip-use",
        "title": "建設廃材から作った燃料チップの量",
        "readerLabel": "建設廃材から作った燃料チップの量"
      },
      {
        "rankingKey": "domestic-wood-pellet-energy-use",
        "title": "燃料に使う国産の木質ペレットの量",
        "readerLabel": "燃料に使う国産の木質ペレットの量"
      }
    ]
  },
  "workers-compensation-annual-report": {
    "categoryKey": "socialsecurity",
    "representatives": [
      {
        "rankingKey": "workers-compensation-insurance-benefit-case-count",
        "title": "労働者災害補償保険給付件数",
        "readerLabel": "労働者災害補償保険給付件数"
      },
      {
        "rankingKey": "average-payment-amount-of-workers-compensation-insurance-benefits",
        "title": "労働者災害補償保険給付平均支給額",
        "readerLabel": "労働者災害補償保険給付平均支給額"
      },
      {
        "rankingKey": "workers-compensation-insurance-benefits-rate",
        "title": "労働者災害補償保険給付率",
        "readerLabel": "労働者災害補償保険給付率"
      }
    ]
  },
  "workplace-accident-survey": {
    "categoryKey": "safetyenvironment",
    "representatives": [
      {
        "rankingKey": "occupational-accident-frequency-rate",
        "title": "労働災害度数率",
        "readerLabel": "労働災害度数率",
        "subtitle": "100万延べ実労働時間あたりの労働災害死傷者数"
      },
      {
        "rankingKey": "frequency-of-occupational-accidents",
        "title": "労働災害発生の頻度",
        "readerLabel": "労働災害発生の頻度"
      },
      {
        "rankingKey": "work-accident-severity",
        "title": "労働災害の重さの程度",
        "readerLabel": "労働災害の重さの程度"
      }
    ]
  }
};

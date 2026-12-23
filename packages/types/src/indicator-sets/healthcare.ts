// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/healthcare.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const HEALTHCARE_SET: IndicatorSet = {
  "key": "healthcare",
  "title": "医療・健康",
  "description": "医療資源の供給、入院利用と費用、健康アウトカムの違いを順に把握する。",
  "category": "welfare",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "physicians-in-medical-facilities-per-100k",
      "shortLabel": "医師数（人口10万人当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "nurses-in-medical-facilities-per-100k",
      "shortLabel": "看護師・准看護師数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "general-hospital-count-per-100k",
      "shortLabel": "一般病院数（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "general-clinic-count-per-100k",
      "shortLabel": "一般診療所数（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "general-hospital-bed-count-per-100k",
      "shortLabel": "一般病院病床数（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "pharmacy-count-per-100k",
      "shortLabel": "薬局数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "pharmacy-sunday-opening-registered-per-100k",
      "shortLabel": "日曜に開く薬局数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "national-medical-expense-per-person",
      "shortLabel": "1人当たり国民医療費",
      "role": "context"
    },
    {
      "rankingKey": "general-hospital-avg-length-of-stay",
      "shortLabel": "一般病院の平均在院日数",
      "role": "context"
    },
    {
      "rankingKey": "general-hospital-bed-occupancy-rate",
      "shortLabel": "病床利用率",
      "role": "context"
    },
    {
      "rankingKey": "deaths-lifestyle-diseases-per-100k",
      "shortLabel": "生活習慣病死亡（日本人人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "deaths-diabetes-per-100k",
      "shortLabel": "糖尿病死亡（日本人人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "deaths-malignant-neoplasms-per-100k",
      "shortLabel": "悪性新生物死亡（日本人人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "deaths-heart-disease-excl-hypertensive-per-100k",
      "shortLabel": "心疾患（高血圧性を除く）死亡（日本人人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "deaths-cerebrovascular-disease-per-100k",
      "shortLabel": "脳血管疾患死亡（日本人人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "deaths-hypertensive-diseases-per-100k",
      "shortLabel": "高血圧性疾患死亡（日本人人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "psychiatric-hospital-count-per-100k",
      "shortLabel": "精神科病院数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "treatment-rate-mood-disorder-outpatient",
      "shortLabel": "気分障害の外来受療率（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "healthy-life-expectancy-male",
      "shortLabel": "健康寿命（男性）",
      "role": "secondary"
    },
    {
      "rankingKey": "healthy-life-expectancy-female",
      "shortLabel": "健康寿命（女性）",
      "role": "secondary"
    },
    {
      "rankingKey": "ambulance-hospital-arrival-time",
      "shortLabel": "救急搬送の病院収容所要時間",
      "role": "secondary"
    },
    {
      "rankingKey": "infant-deaths",
      "shortLabel": "乳児死亡数",
      "role": "context"
    },
    {
      "rankingKey": "infant-mortality-rate-per-1000-births",
      "shortLabel": "乳児死亡率",
      "role": "context"
    },
    {
      "rankingKey": "neonatal-mortality-rate-per-1000-births",
      "shortLabel": "新生児死亡率（出生千対）",
      "role": "secondary"
    },
    {
      "rankingKey": "average-life-expectancy-female-20",
      "shortLabel": "平均余命（女性20歳時点）",
      "role": "context"
    },
    {
      "rankingKey": "average-life-expectancy-female-65",
      "shortLabel": "平均余命（女性65歳時点）",
      "role": "context"
    },
    {
      "rankingKey": "medical-physicians-under-40",
      "shortLabel": "40歳未満の医療施設従事医師数（2024年末）",
      "role": "context"
    },
    {
      "rankingKey": "medical-physicians-age-40-59",
      "shortLabel": "40〜59歳の医療施設従事医師数（2024年末）",
      "role": "context"
    },
    {
      "rankingKey": "medical-physicians-age-60-plus",
      "shortLabel": "60歳以上の医療施設従事医師数（2024年末）",
      "role": "context"
    },
    {
      "rankingKey": "medical-physicians-pediatrics",
      "shortLabel": "小児科の医師数（2024年末）",
      "role": "context"
    },
    {
      "rankingKey": "medical-physicians-obstetrics-gynecology",
      "shortLabel": "産婦人科系の医師数（2024年末）",
      "role": "context"
    },
    {
      "rankingKey": "medical-physicians-emergency-medicine",
      "shortLabel": "救急科の医師数（2024年末）",
      "role": "context"
    },
    {
      "rankingKey": "ambulance-transported-persons",
      "shortLabel": "救急自動車による搬送人員",
      "role": "context"
    },
    {
      "rankingKey": "ambulance-transported-deaths",
      "shortLabel": "救急搬送人員（初診時死亡）",
      "role": "context"
    },
    {
      "rankingKey": "ambulance-transported-severe",
      "shortLabel": "救急搬送人員（重症）",
      "role": "context"
    },
    {
      "rankingKey": "ambulance-transported-moderate",
      "shortLabel": "救急搬送人員（中等症）",
      "role": "context"
    },
    {
      "rankingKey": "ambulance-transported-mild",
      "shortLabel": "救急搬送人員（軽症）",
      "role": "context"
    },
    {
      "rankingKey": "ambulance-transported-other",
      "shortLabel": "救急搬送人員（その他）",
      "role": "context"
    },
    {
      "rankingKey": "annual-emergency-dispatches-per-1000",
      "shortLabel": "救急出動件数（人口千人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "delivery-hospital-count",
      "shortLabel": "分娩取扱病院数（2023年）",
      "role": "secondary"
    },
    {
      "rankingKey": "delivery-clinic-count",
      "shortLabel": "分娩取扱診療所数（2023年）",
      "role": "secondary"
    },
    {
      "rankingKey": "general-perinatal-center-count",
      "shortLabel": "総合周産期母子医療センター（2026年）",
      "role": "secondary"
    },
    {
      "rankingKey": "regional-perinatal-center-count",
      "shortLabel": "地域周産期母子医療センター（2026年）",
      "role": "context"
    },
    {
      "rankingKey": "home-medical-visit-cases",
      "shortLabel": "訪問診療実施件数（2023年9月）",
      "role": "context"
    },
    {
      "rankingKey": "home-nursing-visit-cases",
      "shortLabel": "訪問看護・指導実施件数（2023年9月）",
      "role": "context"
    },
    {
      "rankingKey": "home-helper-users-per-office",
      "shortLabel": "訪問介護利用者数（1事業所当たり）",
      "role": "context"
    },
    {
      "rankingKey": "home-care-worker-annual-income",
      "shortLabel": "訪問介護従事者平均年収",
      "role": "context"
    },
    {
      "rankingKey": "life-expectancy-0-male",
      "shortLabel": "男性平均寿命（2020年）",
      "role": "primary"
    },
    {
      "rankingKey": "life-expectancy-0-female",
      "shortLabel": "女性平均寿命（2020年）",
      "role": "primary"
    },
    {
      "rankingKey": "new-cancer-incidence-count",
      "shortLabel": "がんの新規罹患数（2023年）",
      "role": "context"
    },
    {
      "rankingKey": "k6-score10plus-rate-12plus",
      "shortLabel": "K6が10点以上の割合（12歳以上・不詳除外）",
      "role": "secondary"
    },
    {
      "rankingKey": "suicide-rate-per-100k",
      "shortLabel": "自殺率（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "municipal-mental-health-consultation-extended-persons",
      "shortLabel": "市区町村の精神保健福祉相談延人員",
      "role": "context"
    },
    {
      "rankingKey": "k6-score10plus-estimated-persons-12plus",
      "shortLabel": "K6が10点以上の推計人数（分子）",
      "role": "context"
    },
    {
      "rankingKey": "k6-known-score-estimated-persons-12plus",
      "shortLabel": "K6の点数が判明している推計人数（分母）",
      "role": "context"
    },
    {
      "rankingKey": "outpatient-rate-per-100k",
      "shortLabel": "外来受療率",
      "role": "context"
    },
    {
      "rankingKey": "inpatient-rate-per-100k",
      "shortLabel": "入院受療率",
      "role": "context"
    },
    {
      "rankingKey": "treatment-rate-diabetes-outpatient",
      "shortLabel": "糖尿病の受療率（外来）",
      "role": "context"
    },
    {
      "rankingKey": "emergency-hospital-general-clinic-count-per-100k",
      "shortLabel": "救急告示病院・一般診療所数",
      "role": "context"
    },
    {
      "rankingKey": "deaths-cerebral-infarction-per-100k",
      "shortLabel": "脳梗塞による死亡者数",
      "role": "context"
    },
    {
      "rankingKey": "breast-cancer-asr75-mortality-female",
      "shortLabel": "乳がん 75歳未満年齢調整死亡率",
      "role": "context"
    },
    {
      "rankingKey": "heatstroke-deaths",
      "shortLabel": "熱中症による死亡数",
      "role": "context"
    },
    {
      "rankingKey": "suicide-count",
      "shortLabel": "自殺者数",
      "role": "context"
    },
    {
      "rankingKey": "standardized-mortality-rate-per-1000",
      "shortLabel": "標準化死亡率",
      "role": "context"
    },
    {
      "rankingKey": "life-expectancy-65-male",
      "shortLabel": "男性65歳の平均余命",
      "role": "context"
    },
    {
      "rankingKey": "dementia-death-rate",
      "shortLabel": "認知症の死亡率",
      "role": "context"
    },
    {
      "rankingKey": "complainant-count",
      "shortLabel": "有訴者率",
      "role": "context"
    },
    {
      "rankingKey": "outpatient-count",
      "shortLabel": "通院者率",
      "role": "context"
    },
    {
      "rankingKey": "perinatal-mortality-rate-per-1000-births",
      "shortLabel": "周産期死亡率",
      "role": "context"
    },
    {
      "rankingKey": "low-birthweight-rate-per-1000-births",
      "shortLabel": "低出生体重児の割合",
      "role": "context"
    },
    {
      "rankingKey": "midwife-count",
      "shortLabel": "助産師数",
      "role": "context"
    },
    {
      "rankingKey": "dental-clinic-count",
      "shortLabel": "歯科診療所数",
      "role": "context"
    },
    {
      "rankingKey": "maternity-hospital-consumption-expenditure",
      "shortLabel": "出産の入院料支出",
      "role": "context"
    },
    {
      "rankingKey": "inpatients-treated-outside-prefecture-rate",
      "shortLabel": "県外に入院する患者の割合",
      "role": "context"
    },
    {
      "rankingKey": "outpatients-treated-outside-prefecture-rate",
      "shortLabel": "県外に通う患者の割合",
      "role": "context"
    },
    {
      "rankingKey": "inpatients-from-outside-prefecture-rate",
      "shortLabel": "県外からの入院患者の割合",
      "role": "context"
    },
    {
      "rankingKey": "hospital-delivery-cases",
      "shortLabel": "病院の分娩件数（9月中）",
      "role": "context"
    },
    {
      "rankingKey": "painless-delivery-hospital-count",
      "shortLabel": "無痛分娩を行った病院数",
      "role": "context"
    },
    {
      "rankingKey": "hospital-dialysis-machine-count",
      "shortLabel": "人工透析の装置の台数（病院）",
      "role": "context"
    },
    {
      "rankingKey": "nicu-bed-count",
      "shortLabel": "NICUの病床数",
      "role": "context"
    },
    {
      "rankingKey": "icu-bed-count",
      "shortLabel": "ICUの病床数",
      "role": "context"
    },
    {
      "rankingKey": "palliative-care-ward-bed-count",
      "shortLabel": "緩和ケア病棟の病床数",
      "role": "context"
    },
    {
      "rankingKey": "primary-emergency-pediatric-hospital-count",
      "shortLabel": "夜間・休日に軽症の子どもを診る病院数",
      "role": "context"
    },
    {
      "rankingKey": "secondary-emergency-pediatric-hospital-count",
      "shortLabel": "入院が必要な子どもの救急に対応する病院数",
      "role": "context"
    },
    {
      "rankingKey": "home-visit-medical-clinic-count",
      "shortLabel": "訪問診療をする診療所数",
      "role": "context"
    },
    {
      "rankingKey": "home-care-support-clinic-count",
      "shortLabel": "在宅療養支援診療所数",
      "role": "context"
    },
    {
      "rankingKey": "hospital-home-dental-acceptance-rate",
      "shortLabel": "歯科の訪問診療を受け入れる病院の割合",
      "role": "context"
    },
    {
      "rankingKey": "hospital-sick-child-daycare-count",
      "shortLabel": "職員向けの病児保育がある病院数",
      "role": "context"
    },
    {
      "rankingKey": "radiation-therapy-hospital-count",
      "shortLabel": "放射線治療をする病院数",
      "role": "context"
    },
    {
      "rankingKey": "dental-implant-clinic-rate",
      "shortLabel": "インプラント手術をする歯科診療所の割合",
      "role": "context"
    },
    {
      "rankingKey": "dental-ct-clinic-rate",
      "shortLabel": "歯科用CTがある歯科診療所の割合",
      "role": "context"
    },
    {
      "rankingKey": "dental-home-visit-clinic-count",
      "shortLabel": "自宅への訪問診療をする歯科診療所数",
      "role": "context"
    }
  ],
  "keywords": [
    "医師数",
    "病院数",
    "医療費",
    "医療格差",
    "都道府県",
    "ランキング"
  ]
};

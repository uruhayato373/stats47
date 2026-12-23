// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/health-checkups.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const HEALTH_CHECKUPS_SET: IndicatorSet = {
  "key": "health-checkups",
  "title": "生活習慣と健診",
  "description": "40〜74歳の特定健診受診率、保健指導の実施率、受診者のメタボ該当割合を比較します。受診率の分母は県人口に基づく対象者の推計で、県民全体の健康状態を示す値ではありません。歯科健診は別の対象・分母で表示します。",
  "category": "welfare",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "specific-health-checkup-participation-rate",
      "shortLabel": "特定健診受診率（県別推計対象者が分母）",
      "role": "primary"
    },
    {
      "rankingKey": "specific-health-guidance-completion-rate",
      "shortLabel": "特定保健指導実施率",
      "role": "secondary"
    },
    {
      "rankingKey": "metabolic-syndrome-prevalence-among-checkup-recipients",
      "shortLabel": "特定健診受診者のメタボ該当割合",
      "role": "secondary"
    },
    {
      "rankingKey": "health-checkup-recipients",
      "shortLabel": "生活習慣病健康診断受診延人員",
      "role": "context"
    },
    {
      "rankingKey": "dental-checkup-persons-per-1000",
      "shortLabel": "歯科健診受診延人員（人口千人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "health-checkup-late-dinner-rate",
      "shortLabel": "就寝前2時間以内の夕食が週3回以上",
      "role": "secondary"
    },
    {
      "rankingKey": "health-checkup-breakfast-skipping-rate",
      "shortLabel": "朝食を抜くことが週3回以上",
      "role": "secondary"
    },
    {
      "rankingKey": "vegetable-intake-male-age-adjusted",
      "shortLabel": "男性の野菜摂取量（年齢調整）",
      "role": "secondary"
    },
    {
      "rankingKey": "vegetable-intake-female-age-adjusted",
      "shortLabel": "女性の野菜摂取量（年齢調整）",
      "role": "secondary"
    },
    {
      "rankingKey": "salt-intake-male-age-adjusted",
      "shortLabel": "男性の食塩摂取量（年齢調整）",
      "role": "secondary"
    },
    {
      "rankingKey": "salt-intake-female-age-adjusted",
      "shortLabel": "女性の食塩摂取量（年齢調整）",
      "role": "secondary"
    },
    {
      "rankingKey": "bmi-female-40to69-age-adjusted",
      "shortLabel": "女性のBMI（40〜69歳）",
      "role": "context"
    },
    {
      "rankingKey": "bmi-male-20to69-age-adjusted",
      "shortLabel": "男性のBMI（20〜69歳）",
      "role": "context"
    },
    {
      "rankingKey": "smoking-rate-male-age-adjusted",
      "shortLabel": "男性の習慣的喫煙者割合",
      "role": "context"
    },
    {
      "rankingKey": "alcohol-sales-per-adult-beer",
      "shortLabel": "酒類販売数量（ビール・成人1人）",
      "role": "context"
    },
    {
      "rankingKey": "alcohol-sales-per-adult-sake",
      "shortLabel": "酒類販売数量（清酒・成人1人）",
      "role": "context"
    },
    {
      "rankingKey": "alcohol-sales-per-adult-shochu",
      "shortLabel": "酒類販売数量（焼酎・成人1人）",
      "role": "context"
    },
    {
      "rankingKey": "alcohol-sales-per-adult-total",
      "shortLabel": "酒類販売数量（合計・成人1人）",
      "role": "context"
    },
    {
      "rankingKey": "alcohol-sales-per-adult-whisky",
      "shortLabel": "酒類販売数量（ウイスキー・成人1人）",
      "role": "context"
    },
    {
      "rankingKey": "alcohol-sales-per-adult-wine",
      "shortLabel": "酒類販売数量（ワイン・成人1人）",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-exercise-habit-rate",
      "shortLabel": "運動習慣のある人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-daily-activity-rate",
      "shortLabel": "1日1時間以上歩く人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-daily-drinking-rate",
      "shortLabel": "毎日飲酒する人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-daily-snacking-rate",
      "shortLabel": "毎日間食をとる人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-fast-eating-rate",
      "shortLabel": "食べる速度が速い人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-fast-walking-rate",
      "shortLabel": "歩く速度が速い人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-sufficient-sleep-rate",
      "shortLabel": "睡眠で休養できる人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-weight-gain-10kg-rate",
      "shortLabel": "体重が10kg以上増えた割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-blood-pressure-medication-rate",
      "shortLabel": "血圧の薬を使う人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-glucose-medication-rate",
      "shortLabel": "血糖の薬を使う人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-lipid-medication-rate",
      "shortLabel": "脂質の薬を使う人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-bmi-25-plus-rate",
      "shortLabel": "BMIが25以上の人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-hba1c-65-plus-rate",
      "shortLabel": "HbA1cが6.5%以上の人の割合",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-consumption-expenditure",
      "shortLabel": "人間ドック等の受診料支出",
      "role": "context"
    },
    {
      "rankingKey": "health-checkup-rate-20plus",
      "shortLabel": "健診や人間ドックを受けた人の割合",
      "role": "context"
    },
    {
      "rankingKey": "stomach-cancer-screening-rate-40plus",
      "shortLabel": "胃がん検診を受けた人の割合",
      "role": "context"
    },
    {
      "rankingKey": "lung-cancer-screening-rate-40plus",
      "shortLabel": "肺がん検診を受けた人の割合",
      "role": "context"
    },
    {
      "rankingKey": "colorectal-cancer-screening-rate-40plus",
      "shortLabel": "大腸がん検診を受けた人の割合",
      "role": "context"
    },
    {
      "rankingKey": "breast-cancer-screening-rate-40plus-female",
      "shortLabel": "乳がん検診を受けた人の割合（女性）",
      "role": "context"
    },
    {
      "rankingKey": "cervical-cancer-screening-rate-20plus-female",
      "shortLabel": "子宮頸がん検診を受けた人の割合（女性）",
      "role": "context"
    },
    {
      "rankingKey": "smoking-rate-20plus",
      "shortLabel": "たばこを吸う人の割合",
      "role": "context"
    },
    {
      "rankingKey": "drinking-3plus-days-rate-20plus",
      "shortLabel": "週に3日以上お酒を飲む人の割合",
      "role": "context"
    },
    {
      "rankingKey": "sleep-under-6hours-rate-12plus",
      "shortLabel": "睡眠が6時間未満の人の割合",
      "role": "context"
    },
    {
      "rankingKey": "stress-or-worry-rate-12plus",
      "shortLabel": "悩みやストレスがある人の割合",
      "role": "context"
    },
    {
      "rankingKey": "good-self-rated-health-rate-6plus",
      "shortLabel": "自分の健康をよい・まあよいと感じる人の割合",
      "role": "context"
    },
    {
      "rankingKey": "smoking-cessation-outpatient-hospital-count",
      "shortLabel": "禁煙外来がある病院数",
      "role": "context"
    },
    {
      "rankingKey": "mammography-hospital-count",
      "shortLabel": "マンモグラフィーの検査をする病院数",
      "role": "context"
    }
  ],
  "keywords": [
    "健診",
    "生活習慣病",
    "保健指導",
    "歯科健診"
  ]
};

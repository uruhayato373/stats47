// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/aging-society.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const AGING_SOCIETY_SET: IndicatorSet = {
  "key": "aging-society",
  "title": "少子高齢化",
  "description": "出生の状況と年齢構造、高齢者の暮らす世帯が地域ごとにどう異なるかを把握する。",
  "category": "demographics",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "ratio-65-plus",
      "shortLabel": "高齢化率",
      "role": "primary"
    },
    {
      "rankingKey": "aging-index",
      "shortLabel": "老年化指数（15歳未満人口100人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "total-fertility-rate",
      "shortLabel": "合計特殊出生率",
      "role": "primary"
    },
    {
      "rankingKey": "crude-birth-rate",
      "shortLabel": "粗出生率",
      "role": "secondary"
    },
    {
      "rankingKey": "crude-death-rate",
      "shortLabel": "死亡率",
      "role": "context"
    },
    {
      "rankingKey": "average-age-of-first-marriage-wife",
      "shortLabel": "初婚年齢(妻)",
      "role": "secondary"
    },
    {
      "rankingKey": "population-growth-rate",
      "shortLabel": "人口増減率",
      "role": "context"
    },
    {
      "rankingKey": "natural-increase-rate",
      "shortLabel": "自然増減率",
      "role": "context"
    },
    {
      "rankingKey": "social-increase-rate",
      "shortLabel": "社会増減率",
      "role": "context"
    },
    {
      "rankingKey": "dependent-population-index",
      "shortLabel": "従属人口指数（15～64歳人口100人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "household-ratio-with-65plus",
      "shortLabel": "65歳以上世帯割合",
      "role": "secondary"
    },
    {
      "rankingKey": "marriages-per-total-population",
      "shortLabel": "婚姻率（人口千人）",
      "role": "secondary"
    },
    {
      "rankingKey": "divorces-per-total-population",
      "shortLabel": "離婚率（人口千人）",
      "role": "context"
    },
    {
      "rankingKey": "births",
      "shortLabel": "出生数",
      "role": "context"
    },
    {
      "rankingKey": "death-count",
      "shortLabel": "死亡数",
      "role": "context"
    },
    {
      "rankingKey": "late-elderly-medical-expense-per-insured",
      "shortLabel": "後期高齢者医療費（被保険者1人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "total-population",
      "shortLabel": "総人口",
      "role": "secondary"
    },
    {
      "rankingKey": "single-person-household-old-population-ratio",
      "shortLabel": "高齢単独世帯（一般世帯に対して）",
      "role": "context"
    },
    {
      "rankingKey": "elderly-living-alone-rate",
      "shortLabel": "高齢者の一人暮らしの割合",
      "role": "secondary"
    },
    {
      "rankingKey": "elderly-couple-only-household-ratio",
      "shortLabel": "高齢夫婦のみの世帯の割合",
      "role": "secondary"
    },
    {
      "rankingKey": "young-population-index",
      "shortLabel": "年少人口指数（15～64歳人口100人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "old-population-index",
      "shortLabel": "老年人口指数（15～64歳人口100人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "elderly-workers-ratio",
      "shortLabel": "高齢就業者割合",
      "role": "context"
    },
    {
      "rankingKey": "mothers-age-at-first-birth",
      "shortLabel": "第1子出生時の母の平均年齢",
      "role": "secondary"
    },
    {
      "rankingKey": "unmarried-ratio-male-30-34",
      "shortLabel": "30代前半男性の未婚割合",
      "role": "context"
    },
    {
      "rankingKey": "unmarried-ratio-female-30-34",
      "shortLabel": "30代前半女性の未婚割合",
      "role": "context"
    },
    {
      "rankingKey": "average-age-of-first-marriage-husband",
      "shortLabel": "初婚年齢(夫)",
      "role": "context"
    },
    {
      "rankingKey": "divorced-ratio-male-age-40-49",
      "shortLabel": "離別した人の割合（40代男性）",
      "role": "context"
    },
    {
      "rankingKey": "elderly-single-households-in-dwellings-age-65plus",
      "shortLabel": "住宅に住む高齢単身世帯数",
      "role": "context"
    }
  ],
  "keywords": [
    "少子高齢化",
    "高齢化率",
    "合計特殊出生率",
    "人口減少",
    "都道府県",
    "ランキング"
  ]
};

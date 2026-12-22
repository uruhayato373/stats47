// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/household-assets-debt.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const HOUSEHOLD_ASSETS_DEBT_SET: IndicatorSet = {
  "key": "household-assets-debt",
  "title": "貯蓄と負債",
  "description": "二人以上世帯の貯蓄現在高と金融負債残高、貯蓄率を別々に比較します。世帯属性や調査年の違いを補正した推計は行いません。",
  "category": "economy",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "household-savings-balance",
      "shortLabel": "貯蓄現在高（県庁所在市）",
      "role": "primary"
    },
    {
      "rankingKey": "household-securities-balance",
      "shortLabel": "有価証券の現在高（県庁所在市）",
      "role": "secondary"
    },
    {
      "rankingKey": "household-debt-balance",
      "shortLabel": "負債現在高（県庁所在市）",
      "role": "primary"
    },
    {
      "rankingKey": "household-housing-debt-balance",
      "shortLabel": "住宅・土地のための負債（県庁所在市）",
      "role": "secondary"
    },
    {
      "rankingKey": "financial-assets-balance-multi-person-households",
      "shortLabel": "金融資産残高（貯蓄現在高・二人以上世帯1世帯当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "financial-debt-balance",
      "shortLabel": "金融負債残高（二人以上世帯）",
      "role": "secondary"
    },
    {
      "rankingKey": "avg-savings-rate-worker-households",
      "shortLabel": "平均貯蓄率（勤労者世帯）",
      "role": "secondary"
    },
    {
      "rankingKey": "current-deposit-balance-ratio-multi-person-households",
      "shortLabel": "預貯金が金融資産に占める割合",
      "role": "secondary"
    },
    {
      "rankingKey": "current-life-insurance-balance-ratio-multi-person-households",
      "shortLabel": "生命保険などが金融資産に占める割合",
      "role": "secondary"
    },
    {
      "rankingKey": "current-securities-balance-ratio-multi-person-households",
      "shortLabel": "有価証券が金融資産に占める割合",
      "role": "secondary"
    },
    {
      "rankingKey": "housing-land-liabilities-ratio-multi-person-households",
      "shortLabel": "住宅・土地負債が金融負債に占める割合",
      "role": "secondary"
    },
    {
      "rankingKey": "financial-literacy-correct-rate",
      "shortLabel": "金融リテラシー調査 正誤問題の正答率",
      "role": "context"
    },
    {
      "rankingKey": "securities-balance",
      "shortLabel": "有価証券保有額",
      "role": "context"
    },
    {
      "rankingKey": "housing-land-liabilities-two-or-more-person-households-national-household-survey",
      "shortLabel": "住宅・土地の負債残高",
      "role": "context"
    },
    {
      "rankingKey": "land-house-debt-repayment-worker-households",
      "shortLabel": "住宅ローンの返済額",
      "role": "context"
    },
    {
      "rankingKey": "net-increase-rate-deposits-worker-households",
      "shortLabel": "預貯金の純増率",
      "role": "context"
    },
    {
      "rankingKey": "net-decrease-rate-land-house-loans-worker-households",
      "shortLabel": "住宅ローンの純減率",
      "role": "context"
    }
  ],
  "keywords": [
    "貯蓄",
    "負債",
    "家計"
  ]
};

// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/long-term-care.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const LONG_TERM_CARE_SET: IndicatorSet = {
  "key": "long-term-care",
  "title": "介護認定とサービスの需給",
  "description": "2024年度末の要支援・要介護認定者総数と、介護保険給付・老人ホームの供給を比較します。認定者数は保険者報告の県別集計で、サービス利用人数や人口当たり認定率ではありません。異なる年の給付や施設数との単純な割り算は行いません。",
  "category": "welfare",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "long-term-care-certified-persons",
      "shortLabel": "要支援・要介護認定者数（2024年度末）",
      "role": "primary"
    },
    {
      "rankingKey": "nursing-care-insurance-benefit",
      "shortLabel": "介護保険給付費用額",
      "role": "primary"
    },
    {
      "rankingKey": "nursing-home-count-per-100k-65plus",
      "shortLabel": "老人ホーム数（65歳以上人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "nursing-home-capacity-per-1000-65plus",
      "shortLabel": "老人ホーム定員数（65歳以上人口千人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "nursing-home-residents-per-1000-65plus",
      "shortLabel": "老人ホーム在所者数（65歳以上人口千人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "elderly-living-alone-rate",
      "shortLabel": "65歳以上の一人暮らしの割合",
      "role": "secondary"
    },
    {
      "rankingKey": "nursing-home-staff-per-100k-65plus",
      "shortLabel": "老人ホーム従事者数（65歳以上人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "care-worker-annual-income",
      "shortLabel": "介護職員の平均年収",
      "role": "secondary"
    },
    {
      "rankingKey": "special-nursing-home-residents",
      "shortLabel": "介護老人福祉施設の在所者数",
      "role": "context"
    },
    {
      "rankingKey": "special-nursing-home-staff",
      "shortLabel": "介護老人福祉施設の従事者数",
      "role": "context"
    },
    {
      "rankingKey": "geriatric-health-facility-residents",
      "shortLabel": "介護老人保健施設の在所者数",
      "role": "context"
    },
    {
      "rankingKey": "geriatric-health-facility-staff",
      "shortLabel": "介護老人保健施設の従事者数（常勤）",
      "role": "context"
    },
    {
      "rankingKey": "care-home-yogo-staff",
      "shortLabel": "養護老人ホームの従事者数（常勤）",
      "role": "context"
    },
    {
      "rankingKey": "low-cost-care-home-staff",
      "shortLabel": "軽費老人ホームの従事者数（常勤）",
      "role": "context"
    },
    {
      "rankingKey": "paid-nursing-home-staff",
      "shortLabel": "有料老人ホームの従事者数（常勤）",
      "role": "context"
    }
  ],
  "keywords": [
    "介護",
    "介護保険",
    "老人ホーム"
  ]
};

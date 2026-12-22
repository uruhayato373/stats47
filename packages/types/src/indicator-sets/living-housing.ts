// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/living-housing.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const LIVING_HOUSING_SET: IndicatorSet = {
  "key": "living-housing",
  "title": "暮らし・住まい",
  "description": "住宅ストックの余り方・所有形態・住戸の広さと、住む世帯の形を比較する。",
  "category": "lifestyle",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "vacant-housing-ratio",
      "shortLabel": "空き家率",
      "role": "primary"
    },
    {
      "rankingKey": "owner-occupied-housing-ratio",
      "shortLabel": "持ち家率",
      "role": "secondary"
    },
    {
      "rankingKey": "rented-housing-ratio",
      "shortLabel": "借家比率",
      "role": "secondary"
    },
    {
      "rankingKey": "floor-area-per-dwelling-owner",
      "shortLabel": "持ち家延べ面積（1住宅当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "floor-area-per-dwelling-rented",
      "shortLabel": "借家延べ面積（1住宅当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "households",
      "shortLabel": "世帯数",
      "role": "context"
    },
    {
      "rankingKey": "nuclear-family-households-ratio",
      "shortLabel": "核家族世帯率",
      "role": "secondary"
    },
    {
      "rankingKey": "elderly-couple-only-household-ratio",
      "shortLabel": "高齢夫婦世帯",
      "role": "context"
    },
    {
      "rankingKey": "single-person-household-old-population-ratio",
      "shortLabel": "高齢単独世帯（一般世帯に対して）",
      "role": "secondary"
    },
    {
      "rankingKey": "population-density-per-km2-inhabitable-area",
      "shortLabel": "人口密度（可住地1km²当たり）",
      "role": "context"
    },
    {
      "rankingKey": "habitable-area-ratio",
      "shortLabel": "可住地面積割合",
      "role": "context"
    },
    {
      "rankingKey": "densely-inhabited-district-population-density",
      "shortLabel": "DID人口密度（DID面積1km²当たり）",
      "role": "context"
    },
    {
      "rankingKey": "ratio-never-married-15-plus",
      "shortLabel": "未婚率",
      "role": "context"
    },
    {
      "rankingKey": "marriages",
      "shortLabel": "婚姻件数",
      "role": "context"
    },
    {
      "rankingKey": "divorces",
      "shortLabel": "離婚件数",
      "role": "context"
    },
    {
      "rankingKey": "single-person-household-ratio",
      "shortLabel": "単独世帯割合",
      "role": "secondary"
    },
    {
      "rankingKey": "household-ratio-above-minimum-housing-area",
      "shortLabel": "最低居住面積水準以上の世帯割合",
      "role": "secondary"
    },
    {
      "rankingKey": "new-housing-starts",
      "shortLabel": "着工新設住宅戸数",
      "role": "secondary"
    },
    {
      "rankingKey": "new-owner-occupied-starts",
      "shortLabel": "持家の新設着工戸数",
      "role": "secondary"
    },
    {
      "rankingKey": "new-rental-starts",
      "shortLabel": "貸家の新設着工戸数",
      "role": "secondary"
    },
    {
      "rankingKey": "new-condo-starts",
      "shortLabel": "分譲住宅の新設着工戸数",
      "role": "secondary"
    },
    {
      "rankingKey": "renovation-rate",
      "shortLabel": "リフォーム工事実施率",
      "role": "context"
    },
    {
      "rankingKey": "earthquake-renovation-rate",
      "shortLabel": "耐震改修工事実施率",
      "role": "context"
    },
    {
      "rankingKey": "vacant-housing-rate",
      "shortLabel": "空き家率",
      "role": "context"
    },
    {
      "rankingKey": "vacant-housing-excluding-rental-sale-secondary",
      "shortLabel": "賃貸・売却用及び二次的住宅を除く空き家",
      "role": "context"
    },
    {
      "rankingKey": "vacant-housing-for-rent",
      "shortLabel": "賃貸用の空き家",
      "role": "context"
    },
    {
      "rankingKey": "vacant-housing-for-sale",
      "shortLabel": "売却用の空き家",
      "role": "context"
    },
    {
      "rankingKey": "vacant-housing-secondary-residences",
      "shortLabel": "二次的住宅",
      "role": "context"
    },
    {
      "rankingKey": "single-households-age65plus-male",
      "shortLabel": "65歳以上の男性単独世帯数",
      "role": "context"
    },
    {
      "rankingKey": "single-households-age65plus-female",
      "shortLabel": "65歳以上の女性単独世帯数",
      "role": "context"
    },
    {
      "rankingKey": "average-persons-per-general-household",
      "shortLabel": "一般世帯の平均人員",
      "role": "context"
    },
    {
      "rankingKey": "housing-land-debt-per-household",
      "shortLabel": "住宅・土地のための負債（総世帯平均）",
      "role": "context"
    },
    {
      "rankingKey": "private-rent-consumption-expenditure",
      "shortLabel": "家賃支出",
      "role": "secondary"
    },
    {
      "rankingKey": "private-rental-housing-rent-per-3-3m2",
      "shortLabel": "民営家賃（3.3m²当たり月額）",
      "role": "secondary"
    },
    {
      "rankingKey": "current-liabilities-balance-multi-person-households-per-household",
      "shortLabel": "負債現在高",
      "role": "context"
    },
    {
      "rankingKey": "urban-planning-area",
      "shortLabel": "都市計画区域の指定面積",
      "role": "context"
    },
    {
      "rankingKey": "urbanization-control-area-ratio",
      "shortLabel": "都市計画区域に占める市街化調整区域の割合",
      "role": "context"
    },
    {
      "rankingKey": "urban-parks",
      "shortLabel": "都市公園数",
      "role": "context"
    },
    {
      "rankingKey": "urban-parks-area",
      "shortLabel": "都市公園面積",
      "role": "context"
    },
    {
      "rankingKey": "three-generation-household-members",
      "shortLabel": "3世代世帯人員",
      "role": "context"
    },
    {
      "rankingKey": "general-households",
      "shortLabel": "一般世帯数",
      "role": "context"
    },
    {
      "rankingKey": "detached-house-ratio",
      "shortLabel": "一戸建住宅の割合",
      "role": "context"
    },
    {
      "rankingKey": "apartment-ratio",
      "shortLabel": "共同住宅の割合",
      "role": "context"
    },
    {
      "rankingKey": "wooden-housing-ratio",
      "shortLabel": "木造住宅の割合",
      "role": "context"
    },
    {
      "rankingKey": "barrier-free-housing-rate",
      "shortLabel": "バリアフリー化住宅の割合",
      "role": "context"
    },
    {
      "rankingKey": "site-area-per-dwelling",
      "shortLabel": "住宅の敷地面積",
      "role": "context"
    },
    {
      "rankingKey": "floor-area-new-owner-dwelling",
      "shortLabel": "新築持ち家の床面積",
      "role": "context"
    },
    {
      "rankingKey": "census-household-change-rate-5y",
      "shortLabel": "世帯数の5年間増減率",
      "role": "context"
    }
  ],
  "keywords": [
    "空き家",
    "持ち家",
    "人口密度",
    "世帯構造",
    "未婚率",
    "都道府県",
    "ランキング"
  ]
};

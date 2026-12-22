// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/public-assistance.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const PUBLIC_ASSISTANCE_SET: IndicatorSet = {
  "key": "public-assistance",
  "title": "生活保護と生活困窮",
  "description": "生活保護の受給状況・保護費と、生活困窮者自立支援の新規相談受付件数を分けて比較します。2024年4月〜2025年3月の新規受付。管内市区町村を含む都道府県枠に、同じ県の指定都市・中核市の別掲分を一度ずつ加算する。継続相談の延べ回数や困窮者・生活保護受給者の人数ではない。実施機関の管轄を県に集約し、相談者の居住県別人数とはしない。人口10万人当たりの月平均値は使用しない。",
  "category": "welfare",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "poverty-support-new-consultation-cases",
      "shortLabel": "生活困窮者支援の新規相談受付件数",
      "role": "secondary"
    },
    {
      "rankingKey": "persons-on-public-assistance-per-1000",
      "shortLabel": "生活保護被保護実人員（月平均・人口千人当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "households-on-public-assistance-per-1000",
      "shortLabel": "生活保護被保護実世帯数（月平均・一般世帯千世帯当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "public-assistance-expenses-prefecture",
      "shortLabel": "生活保護費（都道府県財政）",
      "role": "secondary"
    },
    {
      "rankingKey": "public-assistance-facility-capacity-per-1000",
      "shortLabel": "保護施設定員数（被保護実人員千人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "protective-facility-capacity",
      "shortLabel": "保護施設の定員数",
      "role": "context"
    },
    {
      "rankingKey": "protective-facility-residents",
      "shortLabel": "保護施設の在所者数",
      "role": "context"
    },
    {
      "rankingKey": "protective-facility-staff",
      "shortLabel": "保護施設の従事者数（常勤）",
      "role": "context"
    },
    {
      "rankingKey": "elderly-on-public-assistance-per-1000-65plus",
      "shortLabel": "高齢の被保護者の割合",
      "role": "context"
    },
    {
      "rankingKey": "public-assistance-medical-beneficiaries-per-1000",
      "shortLabel": "医療扶助を受ける人の割合",
      "role": "context"
    },
    {
      "rankingKey": "public-assistance-nursing-beneficiaries-per-1000",
      "shortLabel": "介護扶助を受ける人の割合",
      "role": "context"
    },
    {
      "rankingKey": "public-assistance-housing-beneficiaries-per-1000",
      "shortLabel": "住宅扶助を受ける人の割合",
      "role": "context"
    },
    {
      "rankingKey": "public-assistance-education-beneficiaries-per-1000",
      "shortLabel": "教育扶助を受ける人の割合",
      "role": "context"
    },
    {
      "rankingKey": "public-assistance-actual-households-sick-disabled",
      "shortLabel": "傷病・障害の被保護世帯数",
      "role": "context"
    },
    {
      "rankingKey": "public-assistance-started-households",
      "shortLabel": "保護開始世帯数",
      "role": "context"
    },
    {
      "rankingKey": "welfare-office-public-assistance-applications-per-1000-households",
      "shortLabel": "生活保護の申請件数の割合",
      "role": "context"
    },
    {
      "rankingKey": "public-assistance-expenditure-ratio-pref-finance",
      "shortLabel": "生活保護費の歳出割合",
      "role": "context"
    },
    {
      "rankingKey": "elderly-public-assistance-recipients-age-65plus",
      "shortLabel": "生活保護を受ける高齢者数",
      "role": "context"
    }
  ],
  "keywords": [
    "生活保護",
    "生活困窮",
    "社会保障"
  ]
};

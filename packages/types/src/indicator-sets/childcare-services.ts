// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/childcare-services.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const CHILDCARE_SERVICES_SET: IndicatorSet = {
  "key": "childcare-services",
  "title": "保育の需給",
  "description": "保育所等の数・在所児・利用率と認定こども園数に加え、2025年4月1日の保育所等利用申込者数を比較します。申込者には利用中の児童も含まれます。指標によって対象年や集計範囲が異なるため、申込者と別の指標の定員を差し引いて待機児童数とはしません。",
  "category": "education",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "nursery-count-per-100k-0-5",
      "shortLabel": "保育所等数（0～5歳人口10万人当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "nursery-children-per-nursery-teacher",
      "shortLabel": "保育所等在所児数（保育士1人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "nursery-utilization-rate",
      "shortLabel": "保育所等利用率（在所児数／定員数）",
      "role": "secondary"
    },
    {
      "rankingKey": "certified-childcare-center-count-per-100k-0-5",
      "shortLabel": "認定こども園数（0～5歳人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "childcare-applicants",
      "shortLabel": "保育所等利用申込者数（4月1日時点）",
      "role": "secondary"
    },
    {
      "rankingKey": "nursery-waiting-children-count",
      "shortLabel": "保育所等利用待機児童数",
      "role": "context"
    },
    {
      "rankingKey": "childcare-employment-rate",
      "shortLabel": "育児をしている人の就業率",
      "role": "secondary"
    },
    {
      "rankingKey": "nursery-teacher-annual-income",
      "shortLabel": "保育士の平均年収",
      "role": "secondary"
    },
    {
      "rankingKey": "after-school-club-waiting-children-per-100-registered",
      "shortLabel": "学童の待機児童割合",
      "role": "context"
    },
    {
      "rankingKey": "unlicensed-nursery-children-count",
      "shortLabel": "認可外保育の利用児童数",
      "role": "context"
    },
    {
      "rankingKey": "small-scale-nursery-enrolled-children",
      "shortLabel": "小規模保育の在所児数",
      "role": "context"
    },
    {
      "rankingKey": "kindergarten-count-per-100k-3-5",
      "shortLabel": "幼稚園数(人口当たり)",
      "role": "context"
    },
    {
      "rankingKey": "childcare-fee-consumption-expenditure",
      "shortLabel": "保育費用の支出額",
      "role": "context"
    }
  ],
  "keywords": [
    "保育",
    "保育所",
    "待機児童",
    "こども園"
  ]
};

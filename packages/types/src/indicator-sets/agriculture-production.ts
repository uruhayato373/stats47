// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/agriculture-production.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const AGRICULTURE_PRODUCTION_SET: IndicatorSet = {
  "key": "agriculture-production",
  "title": "農業の生産力",
  "description": "農業産出額、農家数、基幹的農業従事者を別々の指標として比較します。総額は人口規模の影響を受けるため、1人当たり指標と混同しません。",
  "category": "industry",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "agricultural-output",
      "shortLabel": "農業産出額",
      "role": "primary"
    },
    {
      "rankingKey": "agricultural-output-per-employed-person",
      "shortLabel": "農業就業者1人当たり農業産出額",
      "role": "secondary"
    },
    {
      "rankingKey": "agricultural-farm-count",
      "shortLabel": "農家数",
      "role": "secondary"
    },
    {
      "rankingKey": "core-agricultural-workers",
      "shortLabel": "基幹的農業従事者数（販売農家）",
      "role": "secondary"
    },
    {
      "rankingKey": "cultivated-area",
      "shortLabel": "耕地面積",
      "role": "secondary"
    },
    {
      "rankingKey": "raw-milk-production",
      "shortLabel": "年間生乳生産量（t）",
      "role": "secondary"
    },
    {
      "rankingKey": "dairy-cattle-count",
      "shortLabel": "乳用牛飼養頭数",
      "role": "secondary"
    },
    {
      "rankingKey": "dairy-cattle-holdings",
      "shortLabel": "乳用牛の飼養戸数",
      "role": "secondary"
    },
    {
      "rankingKey": "beef-cattle-count",
      "shortLabel": "肉用牛飼養頭数",
      "role": "secondary"
    },
    {
      "rankingKey": "pig-count",
      "shortLabel": "豚飼養頭数",
      "role": "secondary"
    },
    {
      "rankingKey": "layer-hen-count",
      "shortLabel": "採卵鶏の成鶏めす（千羽）",
      "role": "secondary"
    },
    {
      "rankingKey": "food-self-sufficiency-rate-calorie",
      "shortLabel": "食料自給率(カロリー)",
      "role": "context"
    },
    {
      "rankingKey": "rice-harvest-volume",
      "shortLabel": "水稲収穫量",
      "role": "context"
    },
    {
      "rankingKey": "rice-yield-per-10a",
      "shortLabel": "水稲の10a当たり収量",
      "role": "context"
    },
    {
      "rankingKey": "land-productivity-per-ha",
      "shortLabel": "耕地1ha当たり生産性",
      "role": "context"
    },
    {
      "rankingKey": "cultivated-land-area-paddy",
      "shortLabel": "田の面積",
      "role": "context"
    },
    {
      "rankingKey": "cultivated-land-area-field",
      "shortLabel": "畑の面積",
      "role": "context"
    },
    {
      "rankingKey": "subsistence-farm-households",
      "shortLabel": "自給的農家数",
      "role": "context"
    },
    {
      "rankingKey": "agricultural-land-conversion-area",
      "shortLabel": "農地の転用面積",
      "role": "context"
    },
    {
      "rankingKey": "sixth-industry-sales-farm-direct-sales-outlets",
      "shortLabel": "農産物直売所の販売額",
      "role": "context"
    },
    {
      "rankingKey": "cut-flower-shipment",
      "shortLabel": "切り花の出荷量",
      "role": "context"
    },
    {
      "rankingKey": "hen-egg-production",
      "shortLabel": "鶏卵の生産量",
      "role": "context"
    },
    {
      "rankingKey": "pig-slaughter-count",
      "shortLabel": "豚のと畜頭数",
      "role": "context"
    },
    {
      "rankingKey": "game-meat-utilization",
      "shortLabel": "ジビエの利用量",
      "role": "context"
    },
    {
      "rankingKey": "deer-processed-count",
      "shortLabel": "解体したシカの頭数",
      "role": "context"
    },
    {
      "rankingKey": "hilly-area-direct-payment-area",
      "shortLabel": "中山間地域の直接支払の交付面積",
      "role": "context"
    },
    {
      "rankingKey": "agricultural-management-entity-count",
      "shortLabel": "農業経営体数",
      "role": "context"
    }
  ],
  "keywords": [
    "農業",
    "農業産出額",
    "農家"
  ]
};

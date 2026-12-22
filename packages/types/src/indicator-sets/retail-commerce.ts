// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/retail-commerce.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const RETAIL_COMMERCE_SET: IndicatorSet = {
  "key": "retail-commerce",
  "title": "商業と小売",
  "description": "小売業の事業所数、売場面積、年間商品販売額、従業者数を比較します。従業者数は社会・人口統計体系の2021年度行に掲載された調査日現在の人数です。販売額の年間フローと調査日のストックを分けて読みます。",
  "category": "economy",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "retail-establishments-by-prefecture",
      "shortLabel": "小売業事業所数",
      "role": "primary"
    },
    {
      "rankingKey": "retail-sales-area-by-class",
      "shortLabel": "小売業売場面積",
      "role": "secondary"
    },
    {
      "rankingKey": "retail-sales-amount-by-prefecture",
      "shortLabel": "小売業年間商品販売額",
      "role": "secondary"
    },
    {
      "rankingKey": "retail-employees",
      "shortLabel": "小売業従業者数",
      "role": "secondary"
    },
    {
      "rankingKey": "department-supermarket-count-per-100k",
      "shortLabel": "百貨店・総合スーパー数(人口10万人あたり)",
      "role": "secondary"
    },
    {
      "rankingKey": "convenience-store-count-commercial",
      "shortLabel": "コンビニ店舗数",
      "role": "secondary"
    },
    {
      "rankingKey": "annual-sales-amount-per-establishment",
      "shortLabel": "商業の1事業所あたり年間商品販売額",
      "role": "secondary"
    },
    {
      "rankingKey": "annual-sales-amount-per-employee",
      "shortLabel": "商業の従業者1人あたり年間商品販売額",
      "role": "secondary"
    },
    {
      "rankingKey": "food-store-count",
      "shortLabel": "飲食料品小売店数",
      "role": "context"
    },
    {
      "rankingKey": "non-store-retailer-count",
      "shortLabel": "無店舗小売の事業所数",
      "role": "context"
    },
    {
      "rankingKey": "convenience-store-sales",
      "shortLabel": "コンビニ販売額",
      "role": "context"
    },
    {
      "rankingKey": "wholesale-annual-sales-amount",
      "shortLabel": "卸売業の年間販売額",
      "role": "context"
    },
    {
      "rankingKey": "department-supermarket-food-sales",
      "shortLabel": "百貨店・スーパーの飲食料品の販売額",
      "role": "context"
    },
    {
      "rankingKey": "department-supermarket-apparel-sales",
      "shortLabel": "百貨店・スーパーの衣料品の販売額",
      "role": "context"
    }
  ],
  "keywords": [
    "小売",
    "商業",
    "販売額",
    "売場面積"
  ]
};

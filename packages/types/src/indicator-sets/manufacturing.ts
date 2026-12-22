// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/manufacturing.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const MANUFACTURING_SET: IndicatorSet = {
  "key": "manufacturing",
  "title": "製造業",
  "description": "製造業の生産規模、拠点と雇用、人員当たりの出荷規模を比較する。",
  "category": "industry",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "manufacturing-shipment-amount",
      "shortLabel": "出荷額",
      "role": "primary"
    },
    {
      "rankingKey": "manufacturing-industry-added-value",
      "shortLabel": "付加価値額",
      "role": "secondary"
    },
    {
      "rankingKey": "manufacturing-establishments",
      "shortLabel": "事業所数",
      "role": "secondary"
    },
    {
      "rankingKey": "manufacturing-employees",
      "shortLabel": "従業者数",
      "role": "secondary"
    },
    {
      "rankingKey": "manufacturing-establishment-site-area",
      "shortLabel": "敷地面積",
      "role": "context"
    },
    {
      "rankingKey": "manufacturing-shipment-amount-per-employee",
      "shortLabel": "出荷額等（従業者1人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "manufacturing-shipment-amount-per-establishment",
      "shortLabel": "出荷額等（1事業所当たり）",
      "role": "context"
    },
    {
      "rankingKey": "industrial-land-price-change-rate",
      "shortLabel": "工業地価変動率",
      "role": "context"
    },
    {
      "rankingKey": "industrial-water-usage",
      "shortLabel": "工業用水量",
      "role": "context"
    },
    {
      "rankingKey": "food-manufacturing-establishments",
      "shortLabel": "食料品製造業の事業所数",
      "role": "secondary"
    },
    {
      "rankingKey": "food-manufacturing-employees",
      "shortLabel": "食料品製造業の従業者数",
      "role": "secondary"
    },
    {
      "rankingKey": "food-manufacturing-shipment-amount",
      "shortLabel": "食料品製造業の出荷額等",
      "role": "secondary"
    },
    {
      "rankingKey": "factory-location-area-annual",
      "shortLabel": "工場立地敷地面積（年次）",
      "role": "secondary"
    },
    {
      "rankingKey": "manufacturing-value-added-ratio",
      "shortLabel": "製造業の付加価値率",
      "role": "context"
    },
    {
      "rankingKey": "factory-establishment-count",
      "shortLabel": "工場立地件数",
      "role": "context"
    },
    {
      "rankingKey": "factory-industrial-park-rate",
      "shortLabel": "工業団地内への立地率",
      "role": "context"
    },
    {
      "rankingKey": "manufacturing-industry-annual-income",
      "shortLabel": "製造業の平均年収",
      "role": "context"
    },
    {
      "rankingKey": "production-process-worker-rate",
      "shortLabel": "生産工程の仕事に就く人の割合",
      "role": "context"
    }
  ],
  "keywords": [
    "製造業",
    "製造品出荷額",
    "付加価値額",
    "工場",
    "事業所",
    "都道府県",
    "ランキング"
  ]
};

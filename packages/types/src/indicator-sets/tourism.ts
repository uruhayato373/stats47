// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/tourism.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const TOURISM_SET: IndicatorSet = {
  "key": "tourism",
  "title": "観光",
  "description": "来訪者の宿泊需要、受入供給と利用率、交通アクセスの違いを把握する。",
  "category": "tourism",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "total-overnight-guests",
      "shortLabel": "延べ宿泊者数（総数）",
      "role": "primary"
    },
    {
      "rankingKey": "room-utilization-rate",
      "shortLabel": "客室稼働率",
      "role": "primary"
    },
    {
      "rankingKey": "total-overnight-guests-foreign",
      "shortLabel": "外国人延べ宿泊者数",
      "role": "primary"
    },
    {
      "rankingKey": "actual-overnight-guests",
      "shortLabel": "実宿泊者数",
      "role": "secondary"
    },
    {
      "rankingKey": "travel-participation-rate-domestic-tourism",
      "shortLabel": "国内旅行率",
      "role": "context"
    },
    {
      "rankingKey": "travel-participation-rate-overseas",
      "shortLabel": "海外旅行率",
      "role": "context"
    },
    {
      "rankingKey": "travel-participation-rate-overnight",
      "shortLabel": "宿泊旅行率",
      "role": "context"
    },
    {
      "rankingKey": "travel-participation-rate-day-trip",
      "shortLabel": "日帰り旅行率",
      "role": "context"
    },
    {
      "rankingKey": "air-passenger-transport",
      "shortLabel": "航空旅客",
      "role": "context"
    },
    {
      "rankingKey": "number-of-simple-lodging-facilities",
      "shortLabel": "簡易宿所数",
      "role": "context"
    },
    {
      "rankingKey": "number-of-hotel-facilities",
      "shortLabel": "ホテル営業施設数",
      "role": "context"
    },
    {
      "rankingKey": "number-of-hotel-rooms",
      "shortLabel": "ホテル客室数",
      "role": "context"
    },
    {
      "rankingKey": "inbound-visitors-by-destination",
      "shortLabel": "訪日外国人の訪問者数（推計）",
      "role": "secondary"
    },
    {
      "rankingKey": "inbound-visit-sample-by-destination",
      "shortLabel": "訪問者数推計の県別回答数",
      "role": "context"
    },
    {
      "rankingKey": "domestic-travel-consumption-by-destination",
      "shortLabel": "日本人旅行者の県内消費額",
      "role": "secondary"
    },
    {
      "rankingKey": "inbound-travel-consumption-by-destination",
      "shortLabel": "訪日外国人旅行者の県内消費額",
      "role": "secondary"
    },
    {
      "rankingKey": "airport-count",
      "shortLabel": "空港数",
      "role": "context"
    },
    {
      "rankingKey": "jr-passenger-transport",
      "shortLabel": "JR輸送人員",
      "role": "context"
    },
    {
      "rankingKey": "total-guest-nights-out-of-prefecture",
      "shortLabel": "県外からの延べ宿泊者数",
      "role": "context"
    },
    {
      "rankingKey": "accommodation-capacity-utilization-rate",
      "shortLabel": "宿泊施設の定員稼働率",
      "role": "context"
    },
    {
      "rankingKey": "foreign-guest-nights-south-korea",
      "shortLabel": "韓国からの延べ宿泊者数",
      "role": "context"
    },
    {
      "rankingKey": "foreign-guest-nights-china",
      "shortLabel": "中国からの延べ宿泊者数",
      "role": "context"
    },
    {
      "rankingKey": "foreign-guest-nights-taiwan",
      "shortLabel": "台湾からの延べ宿泊者数",
      "role": "context"
    },
    {
      "rankingKey": "foreign-guest-nights-usa",
      "shortLabel": "米国からの延べ宿泊者数",
      "role": "context"
    },
    {
      "rankingKey": "onsen-annual-overnight-guest-count",
      "shortLabel": "温泉地の延べ宿泊利用者",
      "role": "context"
    },
    {
      "rankingKey": "onsen-source-count",
      "shortLabel": "温泉の源泉数",
      "role": "context"
    },
    {
      "rankingKey": "travel-annual-participation-rate",
      "shortLabel": "旅行の行動者率",
      "role": "context"
    },
    {
      "rankingKey": "domestic-travel-spending-per-visitor-by-destination",
      "shortLabel": "日本人1人の消費額",
      "role": "context"
    },
    {
      "rankingKey": "inbound-travel-spending-per-visitor-by-destination",
      "shortLabel": "訪日外国人1人の消費額",
      "role": "context"
    }
  ],
  "keywords": [
    "観光",
    "宿泊者数",
    "インバウンド",
    "客室稼働率",
    "都道府県",
    "ランキング"
  ]
};

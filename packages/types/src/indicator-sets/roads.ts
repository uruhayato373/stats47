// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/roads.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const ROADS_SET: IndicatorSet = {
  "key": "roads",
  "title": "道路",
  "description": "道路ストックの延長と密度、利用交通量、整備状況を分けて比較する。",
  "category": "economy",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "road-total-length-with-expressway",
      "shortLabel": "道路実延長(高速含む)",
      "role": "context"
    },
    {
      "rankingKey": "road-expressway-length",
      "shortLabel": "高速道路延長",
      "role": "context"
    },
    {
      "rankingKey": "road-total-length",
      "shortLabel": "道路実延長",
      "role": "context"
    },
    {
      "rankingKey": "road-national-route-length",
      "shortLabel": "一般国道延長",
      "role": "context"
    },
    {
      "rankingKey": "road-prefectural-route-length",
      "shortLabel": "主要地方道延長",
      "role": "context"
    },
    {
      "rankingKey": "road-municipal-length",
      "shortLabel": "市町村道延長",
      "role": "context"
    },
    {
      "rankingKey": "road-length-per-km2",
      "shortLabel": "道路実延長（総面積1km²当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "main-road-paving-rate",
      "shortLabel": "主要道路舗装率",
      "role": "secondary"
    },
    {
      "rankingKey": "average-road-traffic-volume",
      "shortLabel": "道路平均交通量（昼間12時間）",
      "role": "secondary"
    },
    {
      "rankingKey": "roadside-station-count",
      "shortLabel": "道の駅数",
      "role": "context"
    },
    {
      "rankingKey": "road-bridge-diagnosed-count",
      "shortLabel": "道路橋の診断済総数",
      "role": "secondary"
    },
    {
      "rankingKey": "road-bridge-condition-iii-count",
      "shortLabel": "道路橋の早期措置段階（Ⅲ）",
      "role": "secondary"
    },
    {
      "rankingKey": "road-bridge-condition-iv-count",
      "shortLabel": "道路橋の緊急措置段階（Ⅳ）",
      "role": "secondary"
    },
    {
      "rankingKey": "road-tunnel-diagnosed-count",
      "shortLabel": "トンネルの診断済総数",
      "role": "secondary"
    },
    {
      "rankingKey": "road-tunnel-condition-iii-count",
      "shortLabel": "トンネルの早期措置段階（Ⅲ）",
      "role": "secondary"
    },
    {
      "rankingKey": "road-tunnel-condition-iv-count",
      "shortLabel": "トンネルの緊急措置段階（Ⅳ）",
      "role": "secondary"
    },
    {
      "rankingKey": "main-road-length-per-km2",
      "shortLabel": "主要道路実延長（総面積1km²当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "municipal-road-paving-rate",
      "shortLabel": "市町村道舗装率",
      "role": "secondary"
    },
    {
      "rankingKey": "traffic-accident-count-per-1000-km",
      "shortLabel": "交通事故発生件数（道路1000km当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "road-general-prefectural-length",
      "shortLabel": "道路実延長（一般都道府県道）（一般都道府県道のみ）",
      "role": "context"
    },
    {
      "rankingKey": "road-traffic-congestion",
      "shortLabel": "一般道路の混雑度",
      "role": "context"
    },
    {
      "rankingKey": "road-peak-travel-speed",
      "shortLabel": "混雑時の旅行速度",
      "role": "context"
    },
    {
      "rankingKey": "road-bridge-expenses-prefecture",
      "shortLabel": "道路橋りょう費",
      "role": "context"
    }
  ],
  "keywords": [
    "道路",
    "高速道路",
    "国道",
    "県道",
    "舗装率",
    "交通量",
    "道の駅",
    "インフラ"
  ],
  "relatedArticleTagKeys": [
    "道路",
    "高速道路",
    "交通",
    "インフラ"
  ]
};

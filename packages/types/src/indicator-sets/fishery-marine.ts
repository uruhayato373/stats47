// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/fishery-marine.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const FISHERY_MARINE_SET: IndicatorSet = {
  "key": "fishery-marine",
  "title": "漁業（水産業）",
  "description": "漁獲・養殖の供給、産出額、担い手の規模を地域別に把握する。",
  "category": "industry",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "fish-catch",
      "shortLabel": "漁獲量",
      "role": "primary"
    },
    {
      "rankingKey": "marine-fishery-catch",
      "shortLabel": "海面漁獲量",
      "role": "secondary"
    },
    {
      "rankingKey": "inland-fishery-catch",
      "shortLabel": "内水面漁獲量",
      "role": "secondary"
    },
    {
      "rankingKey": "fishing-port-count-ksj",
      "shortLabel": "指定漁港総数",
      "role": "context"
    },
    {
      "rankingKey": "aquaculture-harvest",
      "shortLabel": "養殖収獲量",
      "role": "secondary"
    },
    {
      "rankingKey": "marine-aquaculture-harvest",
      "shortLabel": "海面養殖",
      "role": "context"
    },
    {
      "rankingKey": "inland-aquaculture-harvest",
      "shortLabel": "内水面養殖",
      "role": "context"
    },
    {
      "rankingKey": "marine-fishery-aquaculture-output-value",
      "shortLabel": "海面漁業・養殖業産出額",
      "role": "primary"
    },
    {
      "rankingKey": "marine-fishery-output-value",
      "shortLabel": "海面漁業産出額",
      "role": "context"
    },
    {
      "rankingKey": "fishery-output-value",
      "shortLabel": "漁業産出額（2016年まで）",
      "role": "context"
    },
    {
      "rankingKey": "fishery-workers",
      "shortLabel": "漁業就業者",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-scallop",
      "shortLabel": "ホタテガイ",
      "role": "context"
    },
    {
      "rankingKey": "fishery-species-catch-japanese-squid",
      "shortLabel": "スルメイカ",
      "role": "context"
    },
    {
      "rankingKey": "fishery-species-catch-tuna",
      "shortLabel": "マグロ類",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-bonito",
      "shortLabel": "カツオ",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-mackerel",
      "shortLabel": "サバ類",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-pacific-saury",
      "shortLabel": "サンマ",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-yellowtail",
      "shortLabel": "ブリ類",
      "role": "context"
    },
    {
      "rankingKey": "fishery-species-catch-sardine",
      "shortLabel": "イワシ類",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-pollock",
      "shortLabel": "スケトウダラ",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-kelp",
      "shortLabel": "コンブ類",
      "role": "context"
    },
    {
      "rankingKey": "fishery-species-catch-snow-crab",
      "shortLabel": "ズワイガニ",
      "role": "secondary"
    },
    {
      "rankingKey": "fishery-species-catch-sea-bream",
      "shortLabel": "タイ類",
      "role": "context"
    },
    {
      "rankingKey": "fresh-seafood-consumption-quantity",
      "shortLabel": "生鮮魚介の購入量（県庁所在市）",
      "role": "secondary"
    },
    {
      "rankingKey": "tuna-consumption-quantity",
      "shortLabel": "まぐろの購入量（県庁所在市）",
      "role": "secondary"
    },
    {
      "rankingKey": "bonito-consumption-quantity",
      "shortLabel": "かつおの購入量（県庁所在市・鰹節ではない）",
      "role": "secondary"
    },
    {
      "rankingKey": "grilled-eel-consumption-expenditure",
      "shortLabel": "うなぎのかば焼きの支出額（県庁所在市・量ではない）",
      "role": "secondary"
    },
    {
      "rankingKey": "seafood-processing-plant-count",
      "shortLabel": "水産加工場の数",
      "role": "context"
    },
    {
      "rankingKey": "seafood-processing-workers",
      "shortLabel": "水産加工場で働く人の数",
      "role": "context"
    },
    {
      "rankingKey": "marine-fishery-management-entity-count",
      "shortLabel": "海面漁業の経営体数",
      "role": "context"
    },
    {
      "rankingKey": "inland-fishery-management-entity-count",
      "shortLabel": "内水面漁業の経営体数",
      "role": "context"
    },
    {
      "rankingKey": "cold-storage-plant-count",
      "shortLabel": "冷凍・冷蔵工場の数",
      "role": "context"
    }
  ],
  "keywords": [
    "漁業",
    "水産業",
    "漁獲量",
    "養殖",
    "漁業就業者",
    "漁業産出額",
    "漁港",
    "海面漁業",
    "内水面漁業",
    "都道府県",
    "ランキング"
  ],
  "relatedArticleTagKeys": [
    "fishery",
    "fish-catch",
    "aquaculture",
    "fisheries-industry"
  ]
};

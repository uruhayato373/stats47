// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/regional-transport.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const REGIONAL_TRANSPORT_SET: IndicatorSet = {
  "key": "regional-transport",
  "title": "自動車依存と移動手段",
  "description": "自動車保有、通勤・通学の交通手段、バス事業者を別々に比較します。自動車保有台数から交通空白を直接判定しません。",
  "category": "tourism",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "car-ownership-multi-person-households-per-1000",
      "shortLabel": "自動車所有数量（二人以上世帯千世帯当たり）",
      "role": "context"
    },
    {
      "rankingKey": "commute-by-car",
      "shortLabel": "自家用車通勤・通学者数",
      "role": "primary"
    },
    {
      "rankingKey": "commute-by-bus",
      "shortLabel": "乗合バス通勤・通学者数",
      "role": "secondary"
    },
    {
      "rankingKey": "commute-by-train",
      "shortLabel": "鉄道・電車通勤・通学者数",
      "role": "secondary"
    },
    {
      "rankingKey": "bus-operators",
      "shortLabel": "バス事業者",
      "role": "context"
    },
    {
      "rankingKey": "household-survey-transport-communication-expenditure",
      "shortLabel": "交通・通信支出（二人以上世帯・10〜11月の月平均）",
      "role": "context"
    },
    {
      "rankingKey": "commuters-total",
      "shortLabel": "自宅外通勤・通学者数",
      "role": "context"
    },
    {
      "rankingKey": "gasoline-consumption-quantity",
      "shortLabel": "ガソリン消費量",
      "role": "primary"
    },
    {
      "rankingKey": "automobile-related-group-consumption-expenditure",
      "shortLabel": "自動車等関係費",
      "role": "secondary"
    },
    {
      "rankingKey": "bus-fare-consumption-expenditure",
      "shortLabel": "バス代",
      "role": "secondary"
    },
    {
      "rankingKey": "taxi-driver-annual-income",
      "shortLabel": "タクシー運転者の平均年収",
      "role": "secondary"
    },
    {
      "rankingKey": "bus-driver-annual-income",
      "shortLabel": "バス運転者の平均年収",
      "role": "secondary"
    },
    {
      "rankingKey": "bus-passenger-transport-persons-commercial",
      "shortLabel": "営業用バスの輸送人員",
      "role": "context"
    },
    {
      "rankingKey": "passenger-car-transport-persons-commercial",
      "shortLabel": "タクシー等の輸送人員",
      "role": "context"
    },
    {
      "rankingKey": "commute-by-bicycle",
      "shortLabel": "自転車の通勤・通学者数",
      "role": "context"
    },
    {
      "rankingKey": "commute-on-foot",
      "shortLabel": "徒歩の通勤・通学者数",
      "role": "context"
    },
    {
      "rankingKey": "kei-car-count",
      "shortLabel": "軽自動車等の台数",
      "role": "context"
    },
    {
      "rankingKey": "monthly-parking-consumption-expenditure",
      "shortLabel": "月極駐車場代の支出",
      "role": "context"
    }
  ],
  "keywords": [
    "自動車",
    "交通",
    "通勤",
    "バス"
  ]
};

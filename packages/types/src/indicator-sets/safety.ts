// AUTO-GENERATED — DO NOT EDIT.
// Source of truth: data/themes/catalogs/safety.json
// Regenerate: npm run generate:catalog --workspace=@stats47/data-configs
import type { IndicatorSet } from "../indicator-set";

export const SAFETY_SET: IndicatorSet = {
  "key": "safety",
  "title": "安全",
  "description": "犯罪、交通事故、火災の発生と被害を別の軸として確認する。",
  "category": "safety",
  "usage": "theme",
  "metrics": [
    {
      "rankingKey": "penal-code-offenses-recognized-per-1000",
      "shortLabel": "刑法犯認知件数（人口千人当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "serious-crime-per-100k",
      "shortLabel": "凶悪犯",
      "role": "context"
    },
    {
      "rankingKey": "criminal-recognition-count",
      "shortLabel": "認知件数",
      "role": "context"
    },
    {
      "rankingKey": "violent-crime-per-100k",
      "shortLabel": "粗暴犯",
      "role": "context"
    },
    {
      "rankingKey": "criminal-arrest-rate",
      "shortLabel": "検挙率",
      "role": "secondary"
    },
    {
      "rankingKey": "intellectual-crime-per-100k",
      "shortLabel": "知能犯",
      "role": "context"
    },
    {
      "rankingKey": "theft-offenses-recognized-per-1000",
      "shortLabel": "窃盗犯認知件数（人口千人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "theft-criminal-arrest-rate",
      "shortLabel": "窃盗検挙率",
      "role": "context"
    },
    {
      "rankingKey": "juvenile-criminal-arrest-person-per-population",
      "shortLabel": "少年刑法犯検挙人員（14～19歳人口千人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "drug-enforcement-arrest-count-per-population",
      "shortLabel": "覚醒剤取締検挙件数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "traffic-accident-deaths-per-100k",
      "shortLabel": "交通事故死者数（人口10万人当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "traffic-accident-count-per-population",
      "shortLabel": "交通事故発生件数（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "traffic-accident-count",
      "shortLabel": "事故件数",
      "role": "context"
    },
    {
      "rankingKey": "traffic-accident-deaths-per-100-accidents",
      "shortLabel": "交通事故死者数（交通事故100件当たり）",
      "role": "context"
    },
    {
      "rankingKey": "traffic-accident-injuries-per-100k",
      "shortLabel": "交通事故負傷者数（人口10万人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "traffic-accident-casualties-elderly-65plus",
      "shortLabel": "高齢者事故",
      "role": "secondary"
    },
    {
      "rankingKey": "building-fire-count-per-100-thousand-people",
      "shortLabel": "火災出火件数（人口10万人当たり）",
      "role": "primary"
    },
    {
      "rankingKey": "fire-deaths-per-100k",
      "shortLabel": "火災死者",
      "role": "secondary"
    },
    {
      "rankingKey": "fire-damage-casualties-per-population",
      "shortLabel": "火災死傷者数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "annual-emergency-dispatches-per-1000",
      "shortLabel": "救急出動件数（人口千人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "disaster-damage-amount-per-person",
      "shortLabel": "災害被害額（人口1人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "suicide-rate-per-100k",
      "shortLabel": "自殺率",
      "role": "context"
    },
    {
      "rankingKey": "suicides-per-100k",
      "shortLabel": "自殺者数（日本人人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "accidental-deaths-per-100k",
      "shortLabel": "不慮の事故による死亡者数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "police-officer-count-per-population",
      "shortLabel": "警察官数（人口千人当たり）",
      "role": "secondary"
    },
    {
      "rankingKey": "traffic-accident-injuries",
      "shortLabel": "交通事故負傷者数",
      "role": "context"
    },
    {
      "rankingKey": "flood-damage-general-assets",
      "shortLabel": "水害一般資産等被害額",
      "role": "context"
    },
    {
      "rankingKey": "flood-affected-municipalities",
      "shortLabel": "水害被災市区町村数",
      "role": "context"
    },
    {
      "rankingKey": "natural-disaster-deaths",
      "shortLabel": "自然災害による死者数",
      "role": "secondary"
    },
    {
      "rankingKey": "natural-disaster-missing-persons",
      "shortLabel": "自然災害による行方不明者数",
      "role": "context"
    },
    {
      "rankingKey": "natural-disaster-injured-persons",
      "shortLabel": "自然災害による負傷者数",
      "role": "secondary"
    },
    {
      "rankingKey": "natural-disaster-destroyed-houses",
      "shortLabel": "自然災害による全壊住家棟数",
      "role": "secondary"
    },
    {
      "rankingKey": "natural-disaster-half-destroyed-houses",
      "shortLabel": "自然災害による半壊住家棟数",
      "role": "context"
    },
    {
      "rankingKey": "natural-disaster-partially-damaged-houses",
      "shortLabel": "自然災害による一部破損住家棟数",
      "role": "context"
    },
    {
      "rankingKey": "disaster-recovery-expenses-prefecture",
      "shortLabel": "災害復旧費（都道府県財政）",
      "role": "context"
    },
    {
      "rankingKey": "fire-department-water-count-per-100-thousand-people",
      "shortLabel": "消防水利数",
      "role": "context"
    },
    {
      "rankingKey": "fire-department-member-count-per-100-thousand-people",
      "shortLabel": "消防吏員数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "fire-department-pump-car-count-per-100-thousand-people",
      "shortLabel": "消防ポンプ自動車等現有数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "fire-department-emergency-car-count-per-100k",
      "shortLabel": "救急自動車数（人口10万人当たり）",
      "role": "context"
    },
    {
      "rankingKey": "individual-evacuation-plan-coverage-rate",
      "shortLabel": "個別避難計画の作成率",
      "role": "secondary"
    },
    {
      "rankingKey": "individual-evacuation-plan-listed-persons",
      "shortLabel": "避難行動要支援者名簿の掲載人数",
      "role": "context"
    },
    {
      "rankingKey": "individual-evacuation-plan-covered-persons",
      "shortLabel": "個別避難計画が作成された人数",
      "role": "secondary"
    },
    {
      "rankingKey": "tsunami-evacuation-building-count",
      "shortLabel": "津波避難ビル数",
      "role": "secondary"
    },
    {
      "rankingKey": "tsunami-evacuation-tower-count",
      "shortLabel": "津波避難タワー等数",
      "role": "secondary"
    },
    {
      "rankingKey": "disaster-relief-expenses-prefecture",
      "shortLabel": "災害救助費",
      "role": "context"
    },
    {
      "rankingKey": "consumer-consultation-accepted-cases",
      "shortLabel": "消費生活相談受付件数（年度）",
      "role": "context"
    },
    {
      "rankingKey": "heatstroke-emergency-transports-per-100k",
      "shortLabel": "熱中症の救急搬送 (人口10万人当たり)",
      "role": "context"
    },
    {
      "rankingKey": "fire-station-count",
      "shortLabel": "消防本部・署数",
      "role": "context"
    },
    {
      "rankingKey": "volunteer-firefighters",
      "shortLabel": "消防団員数",
      "role": "context"
    },
    {
      "rankingKey": "volunteer-fire-corps-count",
      "shortLabel": "消防団数",
      "role": "context"
    },
    {
      "rankingKey": "volunteer-fire-corps-branch-count",
      "shortLabel": "消防分団数",
      "role": "context"
    },
    {
      "rankingKey": "ambulance-vehicle-count",
      "shortLabel": "救急自動車数",
      "role": "context"
    },
    {
      "rankingKey": "traffic-accidents-party-a-age-75-plus-per-100k",
      "shortLabel": "75歳以上の運転者の事故率",
      "role": "context"
    },
    {
      "rankingKey": "snow-weather-traffic-accidents-per-100k",
      "shortLabel": "降雪時の交通事故率",
      "role": "context"
    },
    {
      "rankingKey": "traffic-accident-casualties-elementary-pupils-7-12",
      "shortLabel": "小学生の交通事故死傷者数",
      "role": "context"
    },
    {
      "rankingKey": "domestic-violence-consultations-per-100k",
      "shortLabel": "配偶者暴力の相談件数",
      "role": "context"
    },
    {
      "rankingKey": "building-fire-damage-amount-per-building-fire",
      "shortLabel": "火災1件当たりの損害額",
      "role": "context"
    },
    {
      "rankingKey": "elderly-driver-training-75plus",
      "shortLabel": "高齢者講習の受講者数（75歳以上）",
      "role": "context"
    }
  ],
  "keywords": [
    "犯罪",
    "刑法犯",
    "凶悪犯",
    "治安",
    "交通事故",
    "死者数",
    "火災",
    "救急",
    "災害",
    "自殺",
    "都道府県",
    "ランキング"
  ]
};

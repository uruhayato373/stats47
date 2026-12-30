import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kidneyBeanHarvestVolume: MetricConfig = {
  "key": "kidney-bean-harvest-volume",
  "title": "いんげん豆の収穫量",
  "subtitle": "2024年産",
  "description": "1年間に収穫されたいんげん（乾燥させた豆）の重さ。若いさやを食べるさやいんげんは含まない。",
  "note": "農林水産省「作物統計調査」の2024年産。全国の都道府県を調べる年は限られ、他の年は主な産地だけの調査になる。収穫がない埼玉・千葉・東京・神奈川・静岡・三重・滋賀・京都・大阪・兵庫・奈良・和歌山・鳥取・山口・福岡・佐賀・長崎・熊本・大分・宮崎・鹿児島・沖縄は、順位に含まない。0は1tに満たない量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046421",
    "cdCat02": "1013",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046421"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};

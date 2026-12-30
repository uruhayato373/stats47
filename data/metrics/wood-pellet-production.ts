import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodPelletProduction: MetricConfig = {
  "key": "wood-pellet-production",
  "title": "木質ペレットの生産量",
  "description": "1年間に生産された木質粒状燃料（木質ペレット）の重さ。",
  "note": "林野庁「特用林産基礎資料」の値。生産者が特定されるため公表されない埼玉・千葉・福井・静岡・愛知・三重・京都・岡山・熊本・鹿児島・沖縄と、生産量の計上がない栃木・東京・神奈川・大阪・鳥取・香川・長崎・大分は、順位に含まない。公表されない11府県の合計は全国の約3分の1に当たり、上位に入る県が抜けている場合がある。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042794",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産基礎資料",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042794"
  },
  "denominator": "none",
  "surveyId": "special-forest-products-statistics",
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

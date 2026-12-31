import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const maitakeProduction: MetricConfig = {
  "key": "maitake-production",
  "title": "まいたけの生産量",
  "description": "1年間に生産されたまいたけの重さ。",
  "note": "林野庁「特用林産基礎資料」の値。生産者が特定されるため公表されない神奈川・富山・三重・滋賀・兵庫・奈良・広島・山口・長崎・熊本・鹿児島と、生産量の計上がない大阪・和歌山・徳島・香川・愛媛・佐賀・大分・沖縄は、順位に含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002017082",
    "cdCat02": "1011",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産基礎資料",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017082"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003446942",
        "cdCat02": "011",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003446942"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "special-forest-products-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2021
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};

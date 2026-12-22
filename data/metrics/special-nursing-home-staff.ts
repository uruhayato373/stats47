import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNursingHomeStaff: MetricConfig = {
  "isActive": true,
  "key": "special-nursing-home-staff",
  "title": "介護老人福祉施設従事者数",
  "description": "介護老人福祉施設（入所定員30人以上の特別養護老人ホーム）で働く常勤の人の数。専従と兼務を合わせる。10月1日現在。",
  "note": "2018年に全数調査から標本調査へ変わり、以後は推計値。2017年以前の実数とそのまま比べられない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J230126",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};

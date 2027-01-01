import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lakeFisheryManagementEntityCount: MetricConfig = {
  "key": "lake-fishery-management-entity-count",
  "title": "湖で漁業をする経営体の数",
  "description": "湖や沼で魚や貝をとる漁業をする経営体の数。",
  "note": "会社や漁協などの団体と、1年間に湖の上の作業を30日以上した個人を数えた値。値が無い県は、調査の対象の湖で漁業をする経営体が無い。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001822483",
    "cdCat01": "001",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name",
      "coverage": {
        "missing": ["岩手県", "宮城県", "山形県", "埼玉県", "東京都", "富山県", "岐阜県", "静岡県", "愛知県", "三重県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]
      }
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001822483"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2018
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

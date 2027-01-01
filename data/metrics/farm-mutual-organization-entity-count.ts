import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmMutualOrganizationEntityCount: MetricConfig = {
  "key": "farm-mutual-organization-entity-count",
  "title": "農協などの団体が営む農業経営体の数",
  "description": "農業経営体のうち、農協・森林組合などの各種団体の法人であるものの数。",
  "note": "農業経営体は、経営耕地が30a以上の世帯や法人など、一定の規模以上で農業をするか農作業を請け負うもの。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926005",
    "cdCat02": "009",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926005"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072846",
    "cdCat02": "1009",
    "areaTables": "agri-census-2020-06",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072846"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003176940",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "007",
            "008",
            "009"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003176940"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055027",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "007",
            "008",
            "009"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055027"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003278785",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "180",
            "190",
            "200"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003278785"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "single-prefecture-region"
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020
    ]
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
  "isActive": true
};

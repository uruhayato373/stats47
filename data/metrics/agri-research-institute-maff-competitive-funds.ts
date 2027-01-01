import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriResearchInstituteMaffCompetitiveFunds: MetricConfig = {
  "key": "agri-research-institute-maff-competitive-funds",
  "title": "試験研究機関が得た農水省の競争的資金",
  "description": "都道府県の農林水産の試験研究機関が農林水産省の競争的研究資金で獲得した額。",
  "note": "都道府県が設置する農林水産の試験研究機関の分。国や大学の研究機関は含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001910051",
    "valueScale": 0.001,
    "cdCat02": "007",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林水産関係試験研究機関基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001910051"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001794929",
        "cdCat02": "007",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001794929"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.001
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420921",
        "cdCat01": "160",
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420921"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.001
    }
  ],
  "denominator": "none",
  "surveyId": "agricultural-research-institute-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2020
  },
  "yearFormat": "fiscal",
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

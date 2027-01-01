import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriResearchInstituteOtherMinistrySubsidies: MetricConfig = {
  "key": "agri-research-institute-other-ministry-subsidies",
  "title": "試験研究機関への農水省以外の国の補助金",
  "description": "都道府県の農林水産の試験研究機関が農林水産省以外の省庁から受けた補助金などの額。",
  "note": "都道府県が設置する農林水産の試験研究機関の分。国や大学の研究機関は含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001910050",
    "valueScale": 0.001,
    "cdCat02": "008",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林水産関係試験研究機関基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001910050"
  },
  "denominator": "none",
  "surveyId": "agricultural-research-institute-survey",
  "supplementalSources": [
    {
      "years": [
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003388234",
        "cdTab": "170",
        "cdCat01": "100",
        "cdCat02": "220",
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003388234"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001794928",
        "cdCat02": "008",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001794928"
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
        "statsDataId": "0003420920",
        "cdCat02": "220",
        "cdCat01": "100",
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.001
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
      2018,
      2019,
      2020
    ]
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

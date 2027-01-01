import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const threeGenerationHouseholdMembers: MetricConfig = {
  "key": "three-generation-household-members",
  "title": "3世代世帯人員",
  "unit": "人",
  "category": "population",
  "surveyId": "census",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445285",
    "cdCat01": "R1",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/stat-search/files?page=1&toukei=00200521",
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003152521",
        "cdCat01": "0340",
        "cdTab": "7",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "cdCat05": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003152521"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004066060",
        "cdTab": "2025_23",
        "cdCat01": "R1",
        "cdCat02": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066060"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052140",
        "cdCat04": "0250",
        "cdTab": "420",
        "cdCat01": "00710",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052140"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1995,
        2000,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032038",
        "cdTab": "7",
        "cdCat01": "0330",
        "cdCat02": "000",
        "cdCat03": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032038"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "人/10万人",
        "decimalPlaces": 1,
      },
    ],
  },
  "isActive": true,
};

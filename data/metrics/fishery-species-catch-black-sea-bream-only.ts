import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisherySpeciesCatchBlackSeaBreamOnly: MetricConfig = {
  "key": "fishery-species-catch-black-sea-bream-only",
  "title": "クロダイ漁獲量",
  "description": "海の漁業でとれたクロダイの量。",
  "note": "養殖で育てたものは含まない。海に面していない8県は対象外。値が無い県は、とれていないか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043248",
    "cdCat02": "1051",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業・養殖業生産統計年報",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043248"
  },
  "denominator": "none",
  "surveyId": "fishery-aquaculture-production",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002118031",
        "cdCat01": "1001",
        "cdCat02": "1051",
        "areaTables": "marine-fishery-catch-2022",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002118031"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066894",
        "cdCat01": "1001",
        "cdCat02": "1051",
        "areaTables": "marine-fishery-catch-2021",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066894"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002018313",
        "cdCat01": "1001",
        "cdCat02": "1051",
        "areaTables": "marine-fishery-catch-2020",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002018313"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2021,
      2022,
      2023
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

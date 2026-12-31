import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const psychiatricBedAverageLengthOfStay: MetricConfig = {
  "key": "psychiatric-bed-average-length-of-stay",
  "title": "精神病床の平均在院日数",
  "description": "病院の精神病床に入院した患者の平均在院日数。",
  "note": "病院の所在地で数える。患者の住所地で集計する患者調査の平均在院日数とは数え方が違う。病床の種類で分けた値で、精神科病院全体の平均在院日数とは違う。",
  "unit": "日",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045409",
    "cdTab": "310",
    "cdCat01": "110",
    "displayName": "病院報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004045409"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004029028",
        "cdTab": "310",
        "cdCat01": "110",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004029028"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024168",
        "cdTab": "310",
        "cdCat01": "110",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024168"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019980",
        "cdTab": "310",
        "cdCat01": "110",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019980"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "hospital-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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

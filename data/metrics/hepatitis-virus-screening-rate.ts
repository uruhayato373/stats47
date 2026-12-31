import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hepatitisVirusScreeningRate: MetricConfig = {
  "key": "hepatitis-virus-screening-rate",
  "title": "40歳の肝炎ウイルス検診の受診率",
  "description": "市区町村が実施する40歳検診のうち、B型とC型の肝炎ウイルス検診を同時に受けた人の受診率。",
  "note": "年度ごとの集計。市区町村が健康増進事業として行う40歳検診が対象で、職場などで受けた検査は含まない。2022年度は、B型だけ・C型だけの受診率もほとんどの県でほぼ同じ値になる。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004064915",
    "cdTab": "630",
    "cdCat01": "400",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004064915"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004049527",
        "cdTab": "630",
        "cdCat01": "400",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004049527"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027723",
        "cdTab": "630",
        "cdCat01": "400",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027723"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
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

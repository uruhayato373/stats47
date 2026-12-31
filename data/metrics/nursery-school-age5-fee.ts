import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurserySchoolAge5Fee: MetricConfig = {
  "key": "nursery-school-age5-fee",
  "title": "保育所の保育料",
  "subtitle": "5歳児",
  "description": "保育所に通う5歳児の保育料。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。調べる対象や数え方は、調査の年によって見直されている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "09942",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "2019年10月に幼児教育・保育の無償化が始まり、多くの市で保育料がほぼ0円になって、その前の年と比べられないため"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2018
  },
  "yearExclusions": [
    {
      "years": [
        2019,
        2020,
        2021,
        2022,
        2023,
        2024,
        2025
      ],
      "kind": "series-break",
      "reason": "2019年10月に幼児教育・保育の無償化が始まり、多くの市で保育料がほぼ0円になって、その前の年と比べられないため"
    }
  ],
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

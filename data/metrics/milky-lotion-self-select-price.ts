import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const milkyLotionSelfSelectPrice: MetricConfig = {
  "key": "milky-lotion-self-select-price",
  "title": "セルフ向け乳液の価格",
  "subtitle": "カウンセリング化粧品を除く",
  "description": "対面の相談販売を除く乳液の価格。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。数量や規格は、調査の年によって見直されている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "09692",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "ほとんどの市で同じ価格になり、市どうしの順位にならないため"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2023
  },
  "yearExclusions": [
    {
      "years": [
        2000,
        2001,
        2003,
        2004,
        2005,
        2006,
        2007,
        2008
      ],
      "kind": "definition-change",
      "reason": "2009年に都市の平均が548.1円（2008年）から1,410.4円へ大きく変わり、調べる商品の規格が変わったとみられ、前後を比べられないため"
    },
    {
      "years": [
        2024,
        2025
      ],
      "kind": "series-break",
      "reason": "ほとんどの市で同じ価格になり、市どうしの順位にならないため"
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

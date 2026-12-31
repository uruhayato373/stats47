import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const importedWristwatchPrice: MetricConfig = {
  "key": "imported-wristwatch-price",
  "title": "輸入腕時計の価格",
  "subtitle": "輸入品",
  "description": "輸入品の腕時計の価格。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。数量や規格は、調査の年によって見直されている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "09752",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "小売物価統計調査の動向編の表で、この品目の値があるのは2006年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2006
  },
  "yearExclusions": [
    {
      "years": [
        2000,
        2001
      ],
      "kind": "definition-change",
      "reason": "2002年に都市の平均が118,770.9円（2001年）から210,068.9円へ大きく変わり、調べる商品の規格が変わったとみられ、前後を比べられないため"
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

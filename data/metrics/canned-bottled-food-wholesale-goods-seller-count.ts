import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cannedBottledFoodWholesaleGoodsSellerCount: MetricConfig = {
  "key": "canned-bottled-food-wholesale-goods-seller-count",
  "title": "缶詰・瓶詰の食品を扱う卸売事業所の数",
  "subtitle": "ほかの品が本業の事業所も含む",
  "description": "商業統計調査の品目別の集計で、「缶詰・瓶詰の食品」を卸売で販売した事業所の数。業種を問わず数えている。",
  "note": "1つの事業所が扱う品目の分だけ、複数の品目で数えられる。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149507",
    "cdCat01": "0010200",
    "cdCat02": "52291",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149507"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2014,
    "to": 2014
  },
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

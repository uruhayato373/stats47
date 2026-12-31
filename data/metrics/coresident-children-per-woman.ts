import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coresidentChildrenPerWoman: MetricConfig = {
  "key": "coresident-children-per-woman",
  "title": "女性1人当たりの同居する子供の数",
  "description": "15〜69歳の女性1人当たりの、同居している20歳以下の子供の数。",
  "note": "日本人女性が対象で未婚の女性も含む。別に暮らす子や21歳以上の子は数えないため、出生率とは異なる。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003032046",
    "cdTab": "740",
    "cdCat01": "000",
    "cdCat02": "000",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003032046"
  },
  "denominator": "none",
  "surveyId": "census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "国勢調査のこの集計は、e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1995,
      2000,
      2005
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

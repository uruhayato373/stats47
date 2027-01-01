import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const umeGreenFruitUseVolume: MetricConfig = {
  "key": "ume-green-fruit-use-volume",
  "title": "青梅として出荷される梅の量",
  "description": "収穫した梅のうち、青梅のまま使う用途に向けた量。",
  "note": "主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409044",
    "cdTab": "220",
    "cdCat01": "0100",
    "cdCat02": "110",
    "displayName": "特産果樹生産動態等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409044"
  },
  "denominator": "none",
  "surveyId": "special-fruit-production-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の、この項目の県別の値がある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2002, 2003, 2004, 2005, 2006, 2008, 2009, 2010, 2011, 2015, 2016, 2017]},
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

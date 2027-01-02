import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherMeasuringInstrumentManufacturingIndustry4plusEstablishments: MetricConfig = {
  "key": "other-measuring-instrument-manufacturing-industry-4plus-establishments",
  "title": "その他の計量器・測定器・分析機器・試験機・測量機械器具・理化学機械器具製造業の事業所数",
  "subtitle": "従業者4人以上の事業所",
  "description": "経済センサス‐活動調査の製造業の産業分類「その他の計量器・測定器・分析機器・試験機・測量機械器具・理化学機械器具製造業」の事業所の数。",
  "note": "従業者4人以上の事業所の値。2012年2月1日現在の値。事業所は主に作っている品で1つの業種に分けている。値が伏せられた都道府県と、該当する事業所の無い都道府県は順位に含まれない。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389798",
    "cdTab": "811",
    "cdCat01": "9170",
    "areaAxis": {
      "axis": "area",
      "scheme": "name",
      "yearOffset": -1
    },
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389798"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011
    ]
  },
  "yearFormat": "calendar",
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
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};

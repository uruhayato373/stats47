import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pollutionComplaintsSourceCeramicsStoneManufacturingCount: MetricConfig = {
  "key": "pollution-complaints-source-ceramics-stone-manufacturing-count",
  "title": "窯業・土石製品製造業が発生源の公害苦情の件数",
  "description": "市区町村や都道府県の公害苦情の窓口が1年度に受け付けた苦情のうち、発生源が窯業・土石製品製造業のものの件数。",
  "note": "2003年度までの産業分類による区分で、後の区分とはつながらない。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003292970",
    "cdCat01": "0590",
    "cdCat02": "100",
    "displayName": "公害苦情調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003292970"
  },
  "denominator": "none",
  "surveyId": "pollution-complaint-survey",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "2004年度以降の表は別の発生源の区分に変わり、この区分を載せていない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1999,
    "to": 2003
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

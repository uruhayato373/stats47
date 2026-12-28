import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const standardFinancialScaleMunicipal: MetricConfig = {
  "key": "standard-financial-scale-municipal",
  "title": "標準財政規模",
  "subtitle": "市区町村",
  "description": "市区町村が標準的な状態で通常入ると見込まれる、使い道の決まっていない収入の規模。",
  "note": "実際の歳入や歳出の額ではない。人口の多い市区町村ほど大きくなるため、財政の良し悪しは表さない。政令指定都市の行政区は対象外。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000020304",
    "cdCat01": "#D02213",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": {
    "from": 2016,
    "to": 2023,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};

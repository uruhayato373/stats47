import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryLocationPrintingCount: MetricConfig = {
  "key": "factory-location-printing-count",
  "title": "印刷の工場が立地した件数",
  "description": "1年間に、印刷を製造する工場のために用地を取得した件数。",
  "note": "工場を建てるために1,000平方メートル以上の用地を取得した（借りた場合を含む）件数。件数が少なく、年ごとの変動が大きい。2020年は件数のある県がどこも1件で順位が付かないため、2019年までを載せている。該当が無い県は0。",
  "unit": "件",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411456",
    "cdTab": "100",
    "cdCat01": "0550",
    "displayName": "工場立地動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411456"
  },
  "denominator": "none",
  "surveyId": "factory-location-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2019
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryAverageLandPrice: MetricConfig = {
  "key": "factory-average-land-price",
  "title": "工場用地の1m²あたり取得価格",
  "description": "工場立地で取得した用地の平均の価格。",
  "note": "立地が無い県は0になる。製造業と電気・ガス・熱供給業が、工場用に1000m²以上の土地を取得した場合を数える。",
  "unit": "円/m²",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411489",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "工場立地動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411489"
  },
  "denominator": "none",
  "surveyId": "factory-location-survey",
  "supplementalSources": [
    {
      "years": [
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411465",
        "cdTab": "150",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "工場立地動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411465"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2020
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
    "isCalculated": false
  },
  "isActive": true
};

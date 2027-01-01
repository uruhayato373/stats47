import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestGrowingStockVolume: MetricConfig = {
  "key": "forest-growing-stock-volume",
  "title": "森林の木の蓄積量",
  "description": "森林にある立ち木の幹の体積の合計 (森林蓄積)。森林がためている木材の量を示す。",
  "note": "森林計画の対象の森林の値。単位は100立方メートル。",
  "unit": "百m³",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279494",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0390",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279494"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066468",
        "cdCat02": "1016",
        "cdCat01": "1049",
        "areaTables": "forest-resources-2022",
        "displayName": "森林資源の現況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066468"
      },
      "reason": "主出典の農林業センサスは2005年で終わる。同じ森林計画の対象の森林を、同じ項目で載せた林野庁の表から補う (47県で水準のつながりを確認)",
      "valueScale": 10
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2005, 2022]
  },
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

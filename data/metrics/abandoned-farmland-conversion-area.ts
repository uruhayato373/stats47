import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const abandonedFarmlandConversionArea: MetricConfig = {
  "key": "abandoned-farmland-conversion-area",
  "title": "荒廃農地になって減った耕地の面積",
  "description": "減った耕地の面積（かい廃面積）のうち、耕作されずに荒れ、荒廃農地になった田と畑の面積。",
  "note": "前の年の7月15日からの1年間を数える。面積そのものの比較なので、耕地の広い県ほど大きくなりやすい。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046157",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046157"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002008223",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002008223"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114627",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114627"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2023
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
  "isActive": true,
};

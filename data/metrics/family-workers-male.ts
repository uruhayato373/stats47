import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const familyWorkersMale: MetricConfig = {
  "isActive": true,
  "key": "family-workers-male",
  "title": "家族従業者数",
  "subtitle": "男性・国勢調査結果",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F240501",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003067219",
    "cdCat01": "00710",
    "cdCat02": "001",
    "cdCat03": "013",
    "cdCat04": "000",
    "cdTab": "340",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003067219"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410753",
        "cdCat01": "013",
        "cdCat02": "001",
        "cdTab": "334",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410753"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};

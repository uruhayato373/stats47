import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pigShipmentCount: MetricConfig = {
  "key": "pig-shipment-count",
  "title": "豚の出荷頭数",
  "description": "と畜場に出荷された豚を、育てて出荷した県ごとに数えた頭数。",
  "note": "と畜した県ではなく出荷した県に数える。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003368794",
    "cdTab": "330",
    "cdCat01": "100",
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003368794"
  },
  "supplementalSources": [
    {
      "years": [
        2005,
        2006,
        2007,
        2008,
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001882091",
        "cdCat02": "001",
        "areaTables": "livestock-shipments",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001882091"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースに、全都道府県をまとめた豚の出荷頭数の表は2004年より後が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1985,
    "to": 2009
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

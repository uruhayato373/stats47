import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const greenhouseInsuranceSteelHouseCount: MetricConfig = {
  "key": "greenhouse-insurance-steel-house-count",
  "title": "鉄骨ハウスの共済加入棟数",
  "description": "園芸施設共済に加入した、鉄骨を使ったプラスチックハウスの棟数。",
  "note": "共済の区分でプラスチックハウス3類から5類(鉄骨)を合計した。加入した施設の分だけ。",
  "unit": "棟",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363371",
    "cdTab": "0350",
    "cdCat01": "120",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "170",
        "180",
        "190",
        "200"
      ]
    },
    "displayName": "園芸施設共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363371"
  },
  "denominator": "none",
  "surveyId": "greenhouse-mutual-aid-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースの時系列の表に、より後の年度の県別の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2017
  },
  "yearFormat": "fiscal",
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

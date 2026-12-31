import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const logGrownDriedShiitakeProducerCount: MetricConfig = {
  "key": "log-grown-dried-shiitake-producer-count",
  "title": "原木の乾しいたけの生産者の数",
  "description": "原木栽培で乾しいたけを作っている生産者の数。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001874184",
    "cdCat02": "001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産物生産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001874184"
  },
  "denominator": "none",
  "surveyId": "special-forest-products-statistics",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001784444",
        "cdCat02": "001",
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001784444"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290551",
        "cdCat01": "001",
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290551"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後のしいたけの生産者数の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2019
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

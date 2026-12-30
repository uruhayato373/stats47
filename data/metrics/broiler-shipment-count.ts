import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broilerShipmentCount: MetricConfig = {
  "key": "broiler-shipment-count",
  "title": "ブロイラーの出荷羽数",
  "description": "肉用に育てた若鶏（ブロイラー）の1年間の出荷羽数。",
  "note": "2024年2月1日までの1年間の出荷。年間の出荷羽数が3,000羽以上の飼養者を対象にした調査。出荷のない秋田・東京・神奈川・富山・石川・大阪と、値が公表されない栃木・埼玉・滋賀・奈良は、順位に含まない。",
  "unit": "千羽",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004041881",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004041881"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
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

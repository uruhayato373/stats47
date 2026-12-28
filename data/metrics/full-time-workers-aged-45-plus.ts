import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fullTimeWorkersAged45Plus: MetricConfig = {
  "isActive": true,
  "key": "full-time-workers-aged-45-plus",
  "title": "一般労働者数",
  "subtitle": "45歳以上",
  "description": "企業規模10人以上の事業所で働く45歳以上の一般労働者の数。",
  "note": "賃金構造基本統計調査の6月30日時点の人数。企業規模10人以上の事業所で働く一般労働者が対象で、短時間労働者は含まない。原表の10人単位の値を人に直した。",
  "unit": "10人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F341204",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 10,
    "decimalPlaces": 0,
    "displayUnit": "人"
  },
  "calculation": {
    "isCalculated": false
  }
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const japaneseBrownCattleCount: MetricConfig = {
  "key": "japanese-brown-cattle-count",
  "title": "褐毛和種（あか牛）の飼養頭数",
  "description": "肉用牛のうち、褐毛和種の飼養頭数。",
  "note": "2025年2月1日現在。飼養のない群馬・埼玉・東京・新潟・富山・山梨・三重・滋賀・京都・和歌山・香川・福岡・佐賀は、順位に含まない。丸めにより全国値と47県合計は一致しない場合がある。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047183",
    "cdCat02": "1009",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047183"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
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

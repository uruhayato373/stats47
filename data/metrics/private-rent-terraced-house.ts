import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateRentTerracedHouse: MetricConfig = {
  "key": "private-rent-terraced-house",
  "title": "民間の長屋建て借家の家賃",
  "description": "住宅・土地統計調査の民営借家 (専用住宅) のうち、長屋建 (テラスハウスを含む)の1か月当たり家賃の平均。",
  "note": "標本調査の推計値。家賃が0円の借家を除く平均。共益費・管理費は含まない。広さや築年数の違いはそろえていない。",
  "unit": "円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021532",
    "cdCat01": "2",
    "cdCat02": "0",
    "cdCat03": "2",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021532"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356469",
        "cdCat01": "2",
        "cdCat02": "0",
        "cdCat03": "2",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356469"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2018,
      2023
    ]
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

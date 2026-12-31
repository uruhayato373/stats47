import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floorAreaPerDwellingChild1017Household: MetricConfig = {
  "key": "floor-area-per-dwelling-child-10-17-household",
  "title": "10〜17歳の子がいる夫婦世帯の住宅の広さ",
  "description": "住宅・土地統計調査の夫婦と10〜17歳の者から成る世帯が住む住宅の、1住宅当たり延べ面積の平均。",
  "note": "標本調査の推計値。持ち家と借家を合わせた値。世帯の型は夫婦以外でいちばん若い世帯員の年齢で分ける。65歳以上の人も同居する世帯は別の型になる。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021688",
    "cdCat01": "0",
    "cdCat02": "07",
    "cdCat03": "00",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021688"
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
        "statsDataId": "0003355536",
        "cdCat01": "0",
        "cdCat02": "07",
        "cdCat03": "00",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103087",
        "cdCat01": "00016",
        "cdCat02": "28",
        "cdCat03": "00000",
        "cdCat04": "00001",
        "cdCat05": "00000",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103087"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

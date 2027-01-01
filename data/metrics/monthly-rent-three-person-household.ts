import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const monthlyRentThreePersonHousehold: MetricConfig = {
  "key": "monthly-rent-three-person-household",
  "title": "三人暮らしの借家の家賃",
  "description": "住宅・土地統計調査の借家に住む主世帯のうち、3人世帯の1か月当たり家賃の平均。",
  "note": "標本調査の推計値。家賃が0円の世帯を除く平均。共益費・管理費は含まない。公営住宅や社宅も含む。",
  "unit": "円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021496",
    "cdCat01": "3",
    "cdCat02": "2",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021496"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004021513",
    "cdCat01": "0",
    "cdCat02": "3",
    "cdCat03": "2",
    "cdTab": "41-2023",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021513"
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
        "statsDataId": "0003356465",
        "cdCat01": "3",
        "cdCat02": "2",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356465"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104020",
        "cdCat01": "00036",
        "cdCat02": "00019",
        "cdCat03": "00006",
        "cdCat07": "00001",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104020"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356464",
        "cdCat01": "00",
        "cdCat02": "3",
        "cdCat03": "2",
        "cdTab": "95-2018",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356464"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

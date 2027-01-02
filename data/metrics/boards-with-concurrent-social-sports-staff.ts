import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const boardsWithConcurrentSocialSportsStaff: MetricConfig = {
  "key": "boards-with-concurrent-social-sports-staff",
  "title": "社会体育の兼任担当職員がいる教育委員会の数",
  "subtitle": "総数",
  "description": "社会教育調査で、都道府県・市区町村・組合の教育委員会を合わせて、社会体育担当の兼任職員がいる教育委員会の数を数えたもの。",
  "note": "教育委員会の数で、職員の人数ではない。市区町村の数が多い都道府県ほど大きくなりやすく、市町村合併の影響も受ける。",
  "unit": "委員会",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003219694",
    "cdTab": "020",
    "cdCat01": "070",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003219694"
  },
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079746",
        "cdTab": "020",
        "cdCat01": "070",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079746"
      },
      "reason": "2011年度の回の表から、同じ区分の教育委員会数を補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021795",
        "cdCat01": "070",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021795"
      },
      "reason": "2008年度の回の表から、同じ区分の教育委員会数を補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003101166",
        "cdCat01": "00000",
        "cdCat02": "02000",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003101166"
      },
      "reason": "2005年度の回の表から、同じ組織区分・職種区分の教育委員会数を補う"
    }
  ],
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2008,
      2011,
      2015
    ]
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "boards-with-concurrent-social-sports-staff-prefectural",
        "label": "都道府県"
      },
      {
        "type": "series",
        "metric": "boards-with-concurrent-social-sports-staff-city",
        "label": "市（区）"
      },
      {
        "type": "series",
        "metric": "boards-with-concurrent-social-sports-staff-town",
        "label": "町"
      },
      {
        "type": "series",
        "metric": "boards-with-concurrent-social-sports-staff-village",
        "label": "村"
      }
    ]
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};

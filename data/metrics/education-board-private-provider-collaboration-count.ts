import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const educationBoardPrivateProviderCollaborationCount: MetricConfig = {
  "key": "education-board-private-provider-collaboration-count",
  "title": "教育委員会と民間の社会教育事業者の連携件数",
  "description": "教育委員会が民間の社会教育事業者と連携して実施した学級・講座や諸集会の件数。",
  "note": "都道府県と市町村の教育委員会が対象。調査の前年度1年間の実績。",
  "unit": "件",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003222400",
    "cdCat01": "00080",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "140",
        "150",
        "160",
        "170"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003222400"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021806",
        "cdCat01": "080",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "010",
            "020",
            "030",
            "040"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021806"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079749",
        "cdCat01": "00080",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "140",
            "150",
            "160",
            "170"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079749"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2008, 2010, 2014]},
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateOwnedFarmlandArea: MetricConfig = {
  "key": "corporate-owned-farmland-area",
  "title": "法人が所有する農地の面積",
  "description": "法人が所有する農地の面積。事業用と販売用（棚卸資産）の合計。",
  "note": "土地がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003185091",
    "cdCat02": "000",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "130",
        "170"
      ]
    },
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003185091"
  },
  "supplementalSources": [
    {
      "years": [2018, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "国土交通省「法人土地・建物基本調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600470",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013406",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "017",
            "027",
            "014",
            "024"
          ]
        },
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013406"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013296",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "014",
            "024",
            "018",
            "028"
          ]
        },
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013296"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1998, 2003, 2008, 2013, 2018, 2023]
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

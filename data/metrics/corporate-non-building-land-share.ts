import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateNonBuildingLandShare: MetricConfig = {
  "key": "corporate-non-building-land-share",
  "title": "法人の宅地のうち建物以外に使う土地の割合",
  "description": "法人が事業用に所有する宅地などの面積のうち、駐車場、資材置場、グラウンド、空き地など建物以外に使っている土地の割合。",
  "note": "土地がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。対象は法人が事業用に所有する宅地などで、販売用（棚卸資産）の土地は含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003185203",
    "cdCat02": "000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "230"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003185203"
  },
  "supplementalSources": [
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013477",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "062"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013477"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2003],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013354",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "014"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "rowGroup": "土地所在地"
        },
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013354"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、法人土地・建物基本調査の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1998, 2003, 2008, 2013]},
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

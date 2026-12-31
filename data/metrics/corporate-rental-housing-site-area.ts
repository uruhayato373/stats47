import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateRentalHousingSiteArea: MetricConfig = {
  "key": "corporate-rental-housing-site-area",
  "title": "法人が所有する賃貸住宅などの用地面積",
  "description": "法人所有の宅地などのうち、社宅以外の住宅（賃貸用住宅など）の敷地として使っている面積。",
  "note": "土地がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。対象は法人が事業用に所有する宅地などで、販売用（棚卸資産）の土地は含まない。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003185203",
    "cdCat01": "170",
    "cdCat02": "000",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003185203"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "supplementalSources": [
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013367",
        "cdCat01": "038",
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013367"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013477",
        "cdCat01": "038",
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013477"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、法人土地・建物基本調査の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1998,
      2003,
      2008,
      2013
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "m²/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

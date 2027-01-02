import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateShopSiteArea: MetricConfig = {
  "key": "corporate-shop-site-area",
  "title": "法人が所有する店舗用地の面積",
  "description": "法人所有の宅地などのうち、店舗の敷地として使っている面積。",
  "note": "土地がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。対象は法人が事業用に所有する宅地などで、販売用（棚卸資産）の土地は含まない。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003185203",
    "cdCat01": "130",
    "cdCat02": "000",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003185203"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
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
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013367",
        "cdCat01": "014",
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
        "cdCat01": "014",
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013477"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "areaRemap": "single-prefecture-region",
      "entities": [
        "prefecture"
      ]
    }
  ],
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

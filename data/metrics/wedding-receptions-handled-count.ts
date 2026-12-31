import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const weddingReceptionsHandledCount: MetricConfig = {
  "key": "wedding-receptions-handled-count",
  "title": "結婚式場などが扱った結婚式・披露宴の件数",
  "description": "冠婚葬祭業（葬儀業・結婚式場業・互助会）の民営事業所が1年間に扱った結婚式・披露宴の件数。",
  "note": "冠婚葬祭の事業者（民営事業所）が1年間に扱った件数の合計で、事業者のある県で数える。事業者を通さない式は含まない。2021年の調査の件数は前年（2020年）の実績で、感染症の流行の影響を受けている。",
  "unit": "件",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003280",
    "cdTab": "311-2021",
    "cdCat01": "796",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003280"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003215440",
        "cdTab": "1014",
        "cdCat02": "16140",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003215440"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412794",
        "cdTab": "1870",
        "cdCat01": "010",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412794"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2016,
      2021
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

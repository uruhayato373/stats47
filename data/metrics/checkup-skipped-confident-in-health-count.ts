import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const checkupSkippedConfidentInHealthCount: MetricConfig = {
  "key": "checkup-skipped-confident-in-health-count",
  "title": "健康に自信があって健診を受けなかった人の数",
  "description": "20歳以上で、過去1年間に健診や人間ドックを受けなかった理由に「健康状態に自信があり、必要性を感じないから」をあげた人の推計数。",
  "note": "3年に1度の大規模調査の値。入院している人は含まない。抽出調査で、人数は千人単位の推計値。理由は複数回答。",
  "unit": "千人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041073",
    "cdTab": "3170",
    "cdCat01": "190",
    "cdCat02": "135",
    "cdCat03": "110",
    "cdCat04": "1",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041073"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003442406",
        "cdTab": "3170",
        "cdCat01": "190",
        "cdCat02": "135",
        "cdCat03": "110",
        "cdCat04": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003442406"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003201669",
        "cdTab": "3170",
        "cdCat01": "190",
        "cdCat02": "135",
        "cdCat03": "110",
        "cdCat04": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201669"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169407",
        "cdTab": "3170",
        "cdCat01": "190",
        "cdCat02": "135",
        "cdCat03": "110",
        "cdCat04": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169407"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003137141",
        "cdTab": "1160",
        "cdCat01": "220",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003137141"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136315",
        "cdCat01": "9",
        "cdTab": "1940",
        "cdCat02": "010",
        "cdCat03": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136315"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1998,
      2004,
      2013,
      2016,
      2019,
      2022
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

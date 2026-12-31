import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const movieTheaterFilmsScreened: MetricConfig = {
  "key": "movie-theater-films-screened",
  "title": "映画館の年間公開本数",
  "description": "映画館（民営事業所）が1年間に公開した映画の本数を、県内の映画館について合計した数。",
  "note": "その業種を主な事業とする民営事業所で、事業収入の調査に答えたものを集計する。国や地方公共団体が自ら運営する施設は含まない。同じ作品を複数の映画館が公開すると、館ごとに数える。",
  "unit": "本",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003271",
    "cdTab": "315-2021",
    "cdCat01": "801",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003271"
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
        "statsDataId": "0003215382",
        "cdTab": "1017",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003215382"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094876",
        "cdTab": "1017",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094876"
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
        "unit": "本/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

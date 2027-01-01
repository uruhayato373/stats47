import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dementiaGroupHomeEstablishments: MetricConfig = {
  "key": "dementia-group-home-establishments",
  "title": "認知症グループホームの数",
  "description": "経済センサス‐活動調査で、主な事業が「認知症老人グループホーム」の民営事業所の数。",
  "note": "個人経営を含む民営事業所が対象。国や地方公共団体の事業所は含まない。",
  "unit": "事業所",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003218540",
    "cdTab": "004",
    "cdCat01": "18170",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003218540"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085572",
        "cdTab": "004",
        "cdCat01": "20410",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085572"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004005689",
        "cdCat01": "85G",
        "cdCat02": "1",
        "cdTab": "102-2021",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004005689"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "経済センサス‐活動調査の2021年分の全産業の表は産業小分類までで、e-Stat のデータベースにこの業種（細分類）の2021年より後の県別の表が無い"
  },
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

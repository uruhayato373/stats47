import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coastalFisheryCooperativeCount: MetricConfig = {
  "key": "coastal-fishery-cooperative-count",
  "title": "沿海の漁業協同組合の数",
  "description": "沿海地区の出資漁業協同組合(漁協)の数。",
  "note": "都道府県知事が認可した組合の数。年度末の数。",
  "unit": "組合",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003416897",
    "cdTab": "0100",
    "cdCat01": "140",
    "cdCat02": "100",
    "displayName": "水産業協同組合年次報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003416897"
  },
  "denominator": "none",
  "surveyId": "fishery-cooperative-annual-report",
  "supplementalSources": [
    {
      "years": [
        2015,
        2016,
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003371212",
        "cdTab": "0100",
        "cdCat01": "140",
        "cdCat02": "100",
        "displayName": "水産業協同組合年次報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003371212"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに沿海地区の出資漁協の2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2019
    ]
  },
  "yearFormat": "fiscal",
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

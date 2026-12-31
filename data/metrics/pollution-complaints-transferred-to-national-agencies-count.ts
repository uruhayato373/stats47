import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pollutionComplaintsTransferredToNationalAgenciesCount: MetricConfig = {
  "key": "pollution-complaints-transferred-to-national-agencies-count",
  "title": "国などの機関へ移送した公害苦情の件数",
  "description": "公害苦情の窓口が受け付けた苦情のうち、1年度に国などの機関へ移送したものの件数。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003293313",
    "cdCat01": "200",
    "displayName": "公害苦情調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003293313"
  },
  "denominator": "none",
  "surveyId": "pollution-complaint-survey",
  "supplementalSources": [
    {
      "years": [
        1999,
        2000,
        2001,
        2002,
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003293012",
        "cdCat01": "200",
        "displayName": "公害苦情調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003293012"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1999,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

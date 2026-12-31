import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pollutionComplaintsCountNonTypicalSeven: MetricConfig = {
  "key": "pollution-complaints-count-non-typical-seven",
  "title": "典型7公害にあたらない苦情の件数",
  "description": "市区町村や都道府県の公害苦情の窓口が1年度に受け付けた苦情のうち、大気汚染・水質汚濁・土壌汚染・騒音・振動・地盤沈下・悪臭の典型7公害にあたらないものの件数。",
  "note": "廃棄物の投棄の苦情などを含む。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003293285",
    "cdCat01": "340",
    "displayName": "公害苦情調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003293285"
  },
  "denominator": "none",
  "surveyId": "pollution-complaint-survey",
  "supplementalSources": [
    {
      "years": [
        2000,
        2001,
        2002,
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003292968",
        "cdCat01": "340",
        "displayName": "公害苦情調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003292968"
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
    "from": 2000,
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

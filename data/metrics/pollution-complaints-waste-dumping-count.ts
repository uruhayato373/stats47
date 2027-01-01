import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pollutionComplaintsWasteDumpingCount: MetricConfig = {
  "key": "pollution-complaints-waste-dumping-count",
  "title": "廃棄物の投棄の苦情件数",
  "description": "市区町村や都道府県の公害苦情の窓口が1年度に受け付けた苦情のうち、廃棄物の投棄に関するものの件数。",
  "note": "投棄の発生件数ではなく苦情の件数。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003293285",
    "cdCat01": "440",
    "displayName": "公害苦情調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003293285"
  },
  "supplementalSources": [
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003292968",
        "cdCat01": "420",
        "displayName": "公害苦情調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003292968"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003292968",
        "cdCat01": "420",
        "displayName": "公害苦情調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003292968"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003292968",
        "cdCat01": "420",
        "displayName": "公害苦情調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003292968"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "pollution-complaint-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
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

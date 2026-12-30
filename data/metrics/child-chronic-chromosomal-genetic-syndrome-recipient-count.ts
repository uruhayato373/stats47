import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childChronicChromosomalGeneticSyndromeRecipientCount: MetricConfig = {
  "key": "child-chronic-chromosomal-genetic-syndrome-recipient-count",
  "title": "子どもの染色体・遺伝子の病気の受給者数",
  "description": "小児慢性特定疾病の医療受給者証を持っている人のうち、対象疾患群が「染色体又は遺伝子に変化を伴う症候群」の人の数。",
  "note": "医療費の助成を受けている人の数で、患者の総数ではない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066917",
    "cdTab": "1480",
    "cdCat01": "230",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066917"
  },
  "surveyId": "health-admin-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};

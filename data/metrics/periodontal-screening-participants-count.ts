import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const periodontalScreeningParticipantsCount: MetricConfig = {
  "key": "periodontal-screening-participants-count",
  "title": "歯周病検診の受診者数",
  "description": "市区町村が実施した歯周疾患検診を受診した人の数。",
  "note": "2022年度の集計。市区町村が健康増進事業として行う検診（40・50・60・70歳が対象）の集計で、職場や歯科医院で個別に受けた健診は含まない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004064884",
    "cdTab": "400",
    "cdCat02": "000",
    "cdCat03": "000000",
    "cdCat01": "100",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004064884"
  },
  "surveyId": "regional-health-promotion-report",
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};

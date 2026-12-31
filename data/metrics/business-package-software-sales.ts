import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const businessPackageSoftwareSales: MetricConfig = {
  "key": "business-package-software-sales",
  "title": "業務用パッケージソフトの年間売上高",
  "description": "ソフトウェア業の事業所が、業務用のパッケージソフトを売った年間売上高。",
  "note": "ソフトウェア業を主な業務にしている事業所の分だけを数えた。ほかの業種の事業所が扱う分は含まない。事業所の所在地で集計した。",
  "unit": "百万円",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014397",
    "cdCat02": "040",
    "cdCat01": "020",
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014397"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "2009年以降の調査の県別の表のうち、全事業所を対象にしたものには、この区分が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2007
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

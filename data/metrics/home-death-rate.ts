import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeDeathRate: MetricConfig = {
  "key": "home-death-rate",
  "title": "自宅で亡くなった人の割合",
  "description": "亡くなった人のうち、死亡した場所が「自宅」だった人の割合。",
  "note": "亡くなった人の住所がある都道府県で数えた、日本人についての割合。厚生労働省の死亡診断書記入マニュアルでは、自宅にグループホームやサービス付き高齢者向け住宅（有料老人ホームを除く）を含む。看取りだけでなく、事故や急病で自宅で亡くなった場合も含む。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411653",
    "cdTab": "10350",
    "cdCat01": "002100",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411653"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};

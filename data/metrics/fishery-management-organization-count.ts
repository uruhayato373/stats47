import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryManagementOrganizationCount: MetricConfig = {
  "key": "fishery-management-organization-count",
  "title": "水産資源や漁場を管理する漁業者の組織の数",
  "description": "水産資源・漁場・漁獲の管理に取り組む漁業管理組織の数。",
  "note": "漁業管理組織が対象。2013年。",
  "unit": "組織",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003117012",
    "cdTab": "160",
    "cdCat01": "11",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003117012"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに2013年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
  },
  "yearFormat": "calendar",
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

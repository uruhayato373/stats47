import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamagedPublicWorksMunicipalityCount: MetricConfig = {
  "key": "flood-damaged-public-works-municipality-count",
  "title": "公共土木施設が水害を受けた市区町村の数",
  "description": "水害で公共土木施設に被害が出た市区町村の延べ数。",
  "note": "同じ所が1年に何度も被害を受けると、その都度数える延べ数。",
  "unit": "市区町村",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003155647",
    "cdTab": "0010",
    "cdCat01": "1200",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003155647"
  },
  "denominator": "none",
  "surveyId": "flood-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2014
  },
  "yearFormat": "calendar",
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
    "isCalculated": false
  },
  "isActive": true
};

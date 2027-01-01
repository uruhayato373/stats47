import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const urCorporationRentedDwellings: MetricConfig = {
  "key": "ur-corporation-rented-dwellings",
  "title": "UR・公社の借家数",
  "unit": "戸",
  "category": "construction",
  "note": "標本調査の推計値。値が載っていない県は、調査で見つからなかったか、公表されていない。",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "cdCat01": "H132102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000010108"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020208",
    "cdCat01": "H132102",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 1978,
    "to": 2023,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};

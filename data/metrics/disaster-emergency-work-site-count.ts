import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterEmergencyWorkSiteCount: MetricConfig = {
  "key": "disaster-emergency-work-site-count",
  "title": "公共土木施設の災害応急工事の箇所数",
  "description": "災害の直後に被害の拡大を防ぐための水防や仮工事などを行った箇所の数。",
  "note": "都道府県の分で、指定都市と市町村の分は含まない。",
  "unit": "か所",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388012",
    "cdTab": "100",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat04": "120",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388012"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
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
    "isCalculated": false
  },
  "isActive": true
};

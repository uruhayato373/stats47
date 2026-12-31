import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterPublicWorksReportedDamageAmount: MetricConfig = {
  "key": "disaster-public-works-reported-damage-amount",
  "title": "公共土木施設の災害被害の報告額",
  "description": "災害の発生後に都道府県が国へ報告した公共土木施設の被害額。",
  "note": "都道府県の分で、指定都市と市町村の分は含まない。国の査定前の報告の金額。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388000",
    "cdTab": "110",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat04": "120",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388000"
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterNationalSubsidyGrantedAmount: MetricConfig = {
  "key": "disaster-national-subsidy-granted-amount",
  "title": "災害復旧の国庫負担金の交付決定額",
  "description": "公共土木施設の災害復旧のために、国が都道府県の工事に交付すると決めた国庫負担金の額。",
  "note": "前々年度から当年度までに起きた災害の分を合わせた額。都道府県が行う工事の分。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388011",
    "cdCat01": "100",
    "cdCat02": "110",
    "cdCat03": "100",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388011"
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

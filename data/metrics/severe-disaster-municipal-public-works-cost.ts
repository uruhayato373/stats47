import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const severeDisasterMunicipalPublicWorksCost: MetricConfig = {
  "key": "severe-disaster-municipal-public-works-cost",
  "title": "激甚災害になった市町村の災害復旧の金額",
  "description": "特に大きな災害（激甚災害）に指定され、国の補助が上乗せされた市町村の公共土木施設の復旧の金額。",
  "note": "大きな災害があった年と無かった年で大きく変わる。被害が無い県は0。",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388028",
    "cdTab": "250",
    "cdCat01": "110",
    "cdCat03": "110",
    "cdCat04": "130",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "valueScale": 0.001,
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388028"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016
    ]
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
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、2016年度より後の県別の表が無い"
  }
};

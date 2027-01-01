import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riverDisasterRelatedNationalSubsidy: MetricConfig = {
  "key": "river-disaster-related-national-subsidy",
  "title": "川などの災害に関連する改良工事への国の補助金",
  "description": "川などの災害復旧に合わせて改良する工事に、国が1年間に出した補助金。",
  "note": "大きな災害があった年と無かった年で大きく変わる。被害が無い県は0。",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388041",
    "cdTab": "110",
    "cdCat01": "100",
    "cdCat02": "100",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "valueScale": 0.001,
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388041"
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

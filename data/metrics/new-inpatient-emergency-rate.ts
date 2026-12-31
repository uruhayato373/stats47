import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newInpatientEmergencyRate: MetricConfig = {
  "key": "new-inpatient-emergency-rate",
  "title": "新しく入院した患者のうち救急で入院した人の割合",
  "description": "新しく入院した患者のうち、救急として受診して入院した人の割合。",
  "note": "患者調査は抽出調査で、調査日の1日に受診した患者から推計した値。患者の住所がある都道府県で集計する。調査の年ごとに県の順位が大きく入れ替わる項目で、小さな差に意味は無い。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026099",
    "cdTab": "18",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat05": "1",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "03"
      ],
      "denominatorCodes": [
        "01"
      ]
    },
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026099"
  },
  "denominator": "none",
  "surveyId": "patient-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateCertifiedChildcareCenterTeacherAged50PlusRate: MetricConfig = {
  "key": "private-certified-childcare-center-teacher-aged-50-plus-rate",
  "title": "私立こども園の教員に占める50歳以上の割合",
  "description": "私立こども園の本務教員のうち、50歳以上の人の割合。",
  "note": "私立こども園の本務教員が対象。幼保連携型認定こども園が対象。調査年の10月1日現在。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259562",
    "cdCat01": "560",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "0450",
        "0460",
        "0470",
        "0480",
        "0490",
        "0500",
        "0510",
        "0520",
        "0530",
        "0540",
        "0550",
        "0560",
        "0570",
        "0580",
        "0590",
        "0600",
        "0610"
      ],
      "denominatorCodes": [
        "0110"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259562"
  },
  "denominator": "none",
  "surveyId": "school-teachers-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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

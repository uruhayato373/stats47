import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const staffSalaryAgriForestFishStaffSalariesBranchOfficesMunicipal: MetricConfig = {
  "key": "staff-salary-agri-forest-fish-staff-salaries-branch-offices-municipal",
  "title": "職員給",
  "subtitle": "市町村・農林水産業関係・支所・地方事務所・出張所等",
  "description": "地方財政状況調査の「職員給の状況」に載る市町村ごとの値で、原表の項目は「農林水産業関係・職員給・支所・地方事務所・出張所等」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172948",
    "cdTab": "100100",
    "cdCat01": "170",
    "cdCat03": "130",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172948"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2018
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

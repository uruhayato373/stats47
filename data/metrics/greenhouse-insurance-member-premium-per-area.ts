import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const greenhouseInsuranceMemberPremiumPerArea: MetricConfig = {
  "key": "greenhouse-insurance-member-premium-per-area",
  "title": "ハウス・温室1a当たりの共済掛金",
  "description": "施設の面積1a当たりで、加入した農家などが負担した掛金。",
  "note": "園芸施設共済に加入した施設の分だけで、県内のすべての施設ではない。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003368569",
    "cdTab": "0720",
    "cdCat01": "130",
    "cdCat02": "100",
    "displayName": "園芸施設共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003368569"
  },
  "denominator": "none",
  "surveyId": "greenhouse-mutual-aid-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースの時系列の表に、より後の年度の県別の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2011, 2012, 2013],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「園芸施設共済統計表」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500608",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2011,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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

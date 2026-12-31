import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const greenhouseInsuranceCoveragePerHousehold: MetricConfig = {
  "key": "greenhouse-insurance-coverage-per-household",
  "title": "園芸施設共済の1戸当たり補償額",
  "description": "加入した農家1戸当たりの補償の上限額。",
  "note": "園芸施設共済に加入した施設の分だけで、県内のすべての施設ではない。",
  "unit": "千円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003368569",
    "cdTab": "0400",
    "cdCat01": "110",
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
  "years": {
    "from": 2014,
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

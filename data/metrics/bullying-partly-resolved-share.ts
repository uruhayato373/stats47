import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingPartlyResolvedShare: MetricConfig = {
  "key": "bullying-partly-resolved-share",
  "title": "解消に向けた支援が続いているいじめの割合",
  "description": "認知したいじめのうち、年度末の時点で一定の解消が図られ、支援を続けているものの割合。",
  "note": "国立・公立・私立の学校の値。学校からの報告に基づくため、把握の仕方の違いが県の差に出ることがある。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408955",
    "cdTab": "270",
    "cdCat01": "120",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408955"
  },
  "denominator": "none",
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2015
  },
  "yearFormat": "fiscal",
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

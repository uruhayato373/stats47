import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialWasteGlassCeramicsOutput: MetricConfig = {
  "key": "industrial-waste-glass-ceramics-output",
  "title": "産業廃棄物のガラス・コンクリート・陶磁器くずの排出量",
  "description": "産業廃棄物のうち、ガラスくず、コンクリートくず、陶磁器くずの1年度の排出量。",
  "note": "事業活動で出る産業廃棄物の量の推計値。",
  "unit": "千t",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225888",
    "cdCat01": "0140",
    "displayName": "産業廃棄物排出・処理状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225888"
  },
  "denominator": "none",
  "surveyId": "industrial-waste-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2014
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

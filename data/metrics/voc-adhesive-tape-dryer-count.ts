import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vocAdhesiveTapeDryerCount: MetricConfig = {
  "key": "voc-adhesive-tape-dryer-count",
  "title": "揮発性有機化合物（VOC）を出す粘着テープなどの接着乾燥施設の数",
  "description": "大気汚染防止法で届け出られた、粘着テープや包装材料などの製造で使う接着の乾燥施設の数。",
  "note": "大気汚染防止法の届出に基づく数で、電気事業法などの対象施設は含まない。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003362883",
    "cdCat02": "220",
    "cdCat01": "140",
    "displayName": "大気汚染防止法施行状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003362883"
  },
  "denominator": "none",
  "surveyId": "air-pollution-control-law-status",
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
    "colorScheme": "interpolateBlues",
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

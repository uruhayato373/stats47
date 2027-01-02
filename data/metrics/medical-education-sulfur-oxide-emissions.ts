import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalEducationSulfurOxideEmissions: MetricConfig = {
  "key": "medical-education-sulfur-oxide-emissions",
  "title": "医療・教育・研究機関から出る硫黄酸化物の量",
  "description": "医療・教育・研究機関の工場や事業場の施設から1年度に排出された硫黄酸化物の量。",
  "note": "ばい煙を出す施設がある工場・事業場を対象にした調査の集計で、自動車などの排出は含まない。",
  "unit": "千m3N",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350915",
    "cdTab": "120",
    "cdCat01": "120",
    "displayName": "大気汚染物質排出量総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350915"
  },
  "denominator": "none",
  "surveyId": "air-pollutant-emission-survey",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年度が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2002, 2005, 2017, 2020, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "環境省「大気汚染物質排出量総合調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650202",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2002, 2005, 2008, 2011, 2014, 2017, 2020, 2023]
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

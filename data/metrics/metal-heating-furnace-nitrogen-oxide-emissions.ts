import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const metalHeatingFurnaceNitrogenOxideEmissions: MetricConfig = {
  "key": "metal-heating-furnace-nitrogen-oxide-emissions",
  "title": "金属の加熱炉から出る窒素酸化物の量",
  "description": "工場や事業場の金属の加熱炉から1年度に排出された窒素酸化物の量。",
  "note": "ばい煙を出す施設がある工場・事業場を対象にした調査の集計で、自動車などの排出は含まない。",
  "unit": "千m3N",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350911",
    "cdTab": "130",
    "cdCat01": "160",
    "displayName": "大気汚染物質排出量総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350911"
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

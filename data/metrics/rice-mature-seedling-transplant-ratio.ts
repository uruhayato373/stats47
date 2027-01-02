import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceMatureSeedlingTransplantRatio: MetricConfig = {
  "key": "rice-mature-seedling-transplant-ratio",
  "title": "稲の田植えで中苗・成苗を使う面積の割合",
  "description": "作物統計調査で調べた水稲の面積のうち、大きく育てた苗(中苗・成苗)を田植機で植えた面積の割合。",
  "note": "若い苗(稚苗)を田植機で植えた面積や、直まきなど田植機を使わない面積は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003418946",
    "cdCat01": "130",
    "cdCat02": "100",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003418946"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003318269",
        "cdCat01": "100",
        "cdCat02": "140",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003318269"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2015, 2016, 2017, 2018, 2019]
  },
  "yearFormat": "calendar",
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

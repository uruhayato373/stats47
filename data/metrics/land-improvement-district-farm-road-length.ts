import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landImprovementDistrictFarmRoadLength: MetricConfig = {
  "key": "land-improvement-district-farm-road-length",
  "title": "土地改良区などが管理する農道の長さ",
  "description": "農道のうち土地改良区などが管理している区間の長さ。",
  "note": "毎回8月1日現在。幅1.8m以上の農道が対象。",
  "unit": "km",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047521",
    "cdCat02": "1037",
    "cdCat03": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農道整備状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047521"
  },
  "denominator": "none",
  "surveyId": "farm-road-survey",
  "supplementalSources": [
    {
      "years": [2007, 2008, 2009],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「農業資源調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500240",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002062623",
        "cdCat02": "1037",
        "cdCat03": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002062623"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2007, 2008, 2009, 2022, 2024]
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

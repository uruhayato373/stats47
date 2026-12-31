import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceContractFeeCostPer10a: MetricConfig = {
  "key": "rice-contract-fee-cost-per-10a",
  "title": "米作りの10a当たり賃借料・料金",
  "description": "水稲を10a作るのに支払う、作業の委託料や施設の利用料などの費用。",
  "note": "米を販売する個別経営の農家を抽出した標本調査の平均で、調査対象が少ない県ほど値がぶれやすい。対象がほとんど無い県は値が無い。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003423294",
    "cdCat01": "0260",
    "cdTab": "0180",
    "displayName": "農業経営統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003423294"
  },
  "denominator": "none",
  "surveyId": "agriculture-management-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290194",
        "cdCat01": "0900",
        "cdTab": "0180",
        "displayName": "農業経営統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290194"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Statのデータベースに2018年より後の同じ形の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2018
    ]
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

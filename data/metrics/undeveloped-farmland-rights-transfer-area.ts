import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const undevelopedFarmlandRightsTransferArea: MetricConfig = {
  "key": "undeveloped-farmland-rights-transfer-area",
  "title": "これから農地にする土地の権利を移した面積",
  "description": "農業経営基盤強化促進法に基づき、まだ開墾していない土地などの権利を移した1年間の面積。",
  "note": "件数の少ない手続きの値。該当が無い県は0。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386439",
    "cdTab": "110",
    "cdCat01": "100",
    "cdCat02": "110",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386439"
  },
  "denominator": "none",
  "surveyId": "farmland-transfer-survey",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2010, 2011, 2012, 2013, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2010,
    "to": 2023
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
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年が最後"
  }
};

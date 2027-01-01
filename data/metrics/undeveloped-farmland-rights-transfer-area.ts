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
  "years": {
    "years": [
      2014,
      2015,
      2016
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
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、2016年より後の県別の表が無い"
  }
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandInheritanceNotificationCount: MetricConfig = {
  "key": "farmland-inheritance-notification-count",
  "title": "相続などによる農地取得の届出件数",
  "description": "相続などで農地の権利を取得し、農地法第3条の3にもとづいて農業委員会へ届け出た件数。",
  "note": "届出があったものだけを数える。実績のない県は値を載せていない。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386396",
    "cdTab": "100",
    "cdCat01": "100",
    "cdCat02": "100",
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386396"
  },
  "denominator": "none",
  "surveyId": "farmland-transfer-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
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

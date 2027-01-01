import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandActOtherUseRightCount: MetricConfig = {
  "key": "farmland-act-other-use-right-count",
  "title": "農地を使うその他の権利を設定・移転した件数",
  "description": "農地法の許可を受けて、売買や貸し借り以外の形で農地を使う権利を設定したり移したりした1年間の件数。",
  "note": "件数の少ない手続きの値。該当が無い県は0。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386392",
    "cdTab": "120",
    "cdCat01": "100",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386392"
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

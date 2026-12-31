import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandUseRightLeaseByStockCompanyArea: MetricConfig = {
  "key": "farmland-use-right-lease-by-stock-company-area",
  "title": "株式会社が市町村の計画で借りた農地の面積",
  "description": "農業経営基盤強化促進法による賃借権の設定のうち、株式会社(農地所有適格法人を含む)が借り受けた農地の面積。",
  "note": "特例有限会社と使用貸借は含まない。実績のない県は値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386446",
    "cdTab": "110",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "110",
        "190"
      ]
    },
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386446"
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
    "from": 2015,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

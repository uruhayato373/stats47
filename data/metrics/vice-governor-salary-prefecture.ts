import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const viceGovernorSalaryPrefecture: MetricConfig = {
  "key": "vice-governor-salary-prefecture",
  "title": "副知事 給料月額",
  "description": "都道府県の副知事の平均給料月額。",
  "note": "副知事が複数いる県は平均。独自に減額している県は減額後の額。各年4月1日時点の調査。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003133063",
    "valueScale": 100,
    "cdTab": "860",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003133063"
  },
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの表は2013年の調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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

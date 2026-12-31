import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const themeParkIndustrySalesPerWorker: MetricConfig = {
  "key": "theme-park-industry-sales-per-worker",
  "title": "遊園地・テーマパーク・公園の従業者1人当たりの年間売上高",
  "description": "公園、遊園地・テーマパークを主な業務とする事業所の年間売上高を、従業者数で割った値。",
  "note": "対象は公園、遊園地・テーマパークを主な業務にしている事業所。ほかの業種の事業所が副業として行う分は含まない。事業所の所在地で集計した。従業者にはパート・アルバイトなども1人として数える。",
  "unit": "万円",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003063375",
    "cdCat01": "0011000",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003063375"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "2018年・2014年の調査の県別の表は値が伏せられた県が多く、順位が付けられる25県に届かない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2009
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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

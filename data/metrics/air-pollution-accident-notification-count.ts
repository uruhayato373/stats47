import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const airPollutionAccidentNotificationCount: MetricConfig = {
  "key": "air-pollution-accident-notification-count",
  "title": "ばい煙を出す施設の事故の通報件数",
  "description": "ばい煙を出す施設などで事故が起きたとして、大気汚染防止法に基づき自治体に届いた通報の1年間の件数。",
  "note": "通報が無い県は0。件数が少なく、年ごとの変動が大きい。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363360",
    "cdTab": "110",
    "cdCat01": "100",
    "cdCat02": "240",
    "displayName": "大気汚染防止法施行状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363360"
  },
  "denominator": "none",
  "surveyId": "air-pollution-control-law-status",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2013,
      2014,
      2015,
      2016
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
    "reason": "e-Stat のデータベースに、2016年度より後の県別の表が無い"
  }
};

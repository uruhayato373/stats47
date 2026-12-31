import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyParticipationRateOnsenSightseeing: MetricConfig = {
  "key": "hobby-participation-rate-onsen-sightseeing",
  "title": "観光地の見物や温泉めぐりを楽しむ人の割合",
  "subtitle": "15歳以上",
  "description": "15歳以上の人のうち、過去1年間に趣味・娯楽として観光地の見物や温泉めぐりをした人の割合。",
  "note": "1991年調査の値で、対象は15歳以上。標本調査。",
  "unit": "％",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0000090659",
    "cdCat01": "000",
    "cdCat02": "022",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000090659"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 1991,
    "reason": "平成8年以降の社会生活基本調査の趣味・娯楽の種類に、この項目が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1991,
    "to": 1991
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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

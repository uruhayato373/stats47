import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyParticipationRateKeirinBoatAutoRacing: MetricConfig = {
  "key": "hobby-participation-rate-keirin-boat-auto-racing",
  "title": "競輪・競艇・オートレースを楽しむ人の割合",
  "subtitle": "10歳以上",
  "description": "10歳以上の人のうち、過去1年間に競輪・競艇・オートレースをした人の割合。",
  "note": "1996年調査の値。標本調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000091298",
    "cdCat01": "000",
    "cdCat02": "052",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000091298"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 1996,
    "reason": "平成13年以降の社会生活基本調査の趣味・娯楽の種類に、この項目が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 1996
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

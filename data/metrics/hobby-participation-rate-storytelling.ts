import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyParticipationRateStorytelling: MetricConfig = {
  "key": "hobby-participation-rate-storytelling",
  "title": "演芸を見る人の割合",
  "subtitle": "15歳以上",
  "description": "15歳以上の人のうち、過去1年間に落語などの演芸の鑑賞をした人の割合。",
  "note": "1986年の調査だけにある項目。標本調査。次の回からは「演芸・演劇・舞踊鑑賞」にまとめられた。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000090216",
    "cdCat01": "000",
    "cdCat02": "077",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000090216"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "seriesEnd": {
    "lastYear": 1986,
    "reason": "社会生活基本調査の次の回から、この項目が調査票に無い。"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1986,
    "to": 1986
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

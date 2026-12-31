import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticBusinessTripParticipationRate: MetricConfig = {
  "key": "domestic-business-trip-participation-rate",
  "title": "泊まりがけの国内出張・研修に行く人の割合",
  "subtitle": "10歳以上",
  "description": "10歳以上の人のうち、過去1年間に業務出張・研修などで国内へ1泊2日以上の旅行をした人の割合。",
  "note": "観光や帰省以外の業務出張・研修・その他の旅行。仕事をしていない人も分母に含む。標本調査。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003065379",
    "cdCat01": "019",
    "cdCat02": "001",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003065379"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000092171",
        "cdCat01": "000",
        "cdCat02": "018",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000092171"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000091303",
        "cdCat01": "000",
        "cdCat02": "018",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000091303"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "平成28年以降の社会生活基本調査には、業務出張・研修の旅行をした人の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1996,
      2001,
      2011
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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

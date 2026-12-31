import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childSpineLimbAbnormalityRateHighSchool: MetricConfig = {
  "key": "child-spine-limb-abnormality-rate-high-school",
  "title": "背骨・胸郭・手足に異常がある子どもの割合",
  "subtitle": "高校生",
  "description": "健康診断を受けた高校生のうち、背骨（せき柱）・胸郭・手足の状態に異常がある人の割合（男女計）。",
  "note": "抽出した学校の健康診断から求めた標本調査の値で、県ごとの小さな差は誤差のことがある。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003146847",
    "cdCat01": "10",
    "cdCat02": "105",
    "cdCat03": "340",
    "displayName": "学校保健統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003146847"
  },
  "denominator": "none",
  "surveyId": "school-health-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2019
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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

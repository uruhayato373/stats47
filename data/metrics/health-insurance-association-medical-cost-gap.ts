import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthInsuranceAssociationMedicalCostGap: MetricConfig = {
  "isActive": true,
  "surveyScope": "not-applicable",
  "surveyScopeReason": "全国健康保険協会などの保険者が事業の実績を報告する業務の集計で、統計調査を原典としないため",
  "key": "health-insurance-association-medical-cost-gap",
  "title": "協会けんぽの1人当たり医療費",
  "subtitle": "全国との差・年齢調整後",
  "description": "協会けんぽの加入者1人当たり医療費が、年齢構成の違いをならしたうえで全国よりどれだけ高いか低いか。",
  "note": "全国健康保険協会の地域差指数から1を引いた値。0.1は全国より10％高く、-0.1は10％低いことを表す。",
  "denominator": "none",
  "unit": "指数",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J4206",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "zero",
    "isReversed": true
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 3
  },
  "calculation": {
    "isCalculated": false
  }
};

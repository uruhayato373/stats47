import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const afterSchoolClubWaitingChildrenPer100Registered: MetricConfig = {
  "key": "after-school-club-waiting-children-per-100-registered",
  "title": "放課後児童クラブの待機児童数",
  "subtitle": "登録児童100人当たり",
  "description": "放課後児童クラブの待機児童数を、同じ年の登録児童数で割り、登録児童100人当たりに換算した値。各都道府県から報告された放課後児童クラブの実施状況の集計で、指定都市・中核市を含む県全体の値。",
  "note": "待機児童は、利用を申し込んだが、調査日に利用 (登録) できなかった児童。ほかのクラブを利用している児童、保護者の私的な理由で特定のクラブを希望して待っている児童は含まない。対象とする児童の範囲は自治体が地域の需要に応じて定めている。毎年5月1日現在。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {}
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2022,
    "to": 2025,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "scaleFactor": 100,
    "numeratorKey": "after-school-club-waiting-children",
    "denominatorKey": "after-school-club-registered-children",
    "description": "待機児童数 ÷ 登録児童数 × 100。どちらも同じ年の5月1日現在。",
  },
  "isActive": true,
};

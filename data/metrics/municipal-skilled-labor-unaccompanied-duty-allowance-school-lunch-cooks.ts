import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalSkilledLaborUnaccompaniedDutyAllowanceSchoolLunchCooks: MetricConfig = {
  "key": "municipal-skilled-labor-unaccompanied-duty-allowance-school-lunch-cooks",
  "title": "技能労務職員（用務員・運転手など） 単身赴任手当",
  "subtitle": "学校給食員",
  "description": "市区町村の技能労務職員のうち学校給食員1人当たりの単身赴任手当の月額。",
  "note": "市区町村の値だけで、政令指定都市は含まない。清掃、学校給食、守衛、用務員、自動車運転などの仕事をする職員が対象。受け取っていない職員も含めた平均で、該当する職員がいない市区町村も0になっている。職員が少ない一部の市区町村は秘匿されている。値が0でない市区町村はごく一部。各年4月1日時点の調査。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131765",
    "cdTab": "630",
    "cdCat01": "30",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131765"
  },
  "surveyId": "local-public-employee-salary",
  "entities": [
    "city"
  ],
  "years": {
    "years": [
      2008
    ]
  },
  "yearFormat": "calendar",
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "2013年の調査の表は全市区町村の値が0で、順位が作れない"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "groupKey": "local-public-employee-skilled-labor-unaccompanied-duty-allowance",
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

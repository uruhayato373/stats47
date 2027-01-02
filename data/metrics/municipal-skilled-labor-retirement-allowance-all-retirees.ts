import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalSkilledLaborRetirementAllowanceAllRetirees: MetricConfig = {
  "key": "municipal-skilled-labor-retirement-allowance-all-retirees",
  "title": "技能労務職員（用務員・運転手など） 全退職者の平均退職手当",
  "subtitle": "全技能労務職員",
  "description": "定年より前の退職も含めた、市区町村の技能労務職員の退職手当の1人当たり平均額。",
  "note": "市区町村の値だけで、政令指定都市は含まない。清掃、学校給食、守衛、用務員、自動車運転などの仕事をする職員が対象。原表は該当する退職者がいない市区町村を0としている。職員が少ない一部の市区町村は秘匿されている。各年4月1日時点の調査。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003133004",
    "cdTab": "773",
    "cdCat01": "10",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003133004"
  },
  "surveyId": "local-public-employee-salary",
  "entities": [
    "city"
  ],
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131765",
        "cdTab": "771",
        "cdCat01": "10",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131765"
      },
      "reason": "主出典の表に無い2008年を、同じ項目を同じ定義で載せた前の回の市区町村の表から補う"
    }
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
  },
  "yearFormat": "calendar",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの市区町村の表は2013年の調査まで"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "groupKey": "local-public-employee-skilled-labor-retirement-allowance-all-retirees",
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

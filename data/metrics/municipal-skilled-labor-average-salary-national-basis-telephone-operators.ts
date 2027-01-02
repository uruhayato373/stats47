import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalSkilledLaborAverageSalaryNationalBasisTelephoneOperators: MetricConfig = {
  "key": "municipal-skilled-labor-average-salary-national-basis-telephone-operators",
  "title": "技能労務職員（用務員・運転手など） 平均給与月額（国比較ベース）",
  "subtitle": "電話交換手",
  "description": "時間外勤務手当などを除き、国の給与と同じ範囲にそろえた市区町村の技能労務職員のうち電話交換手の平均給与月額。",
  "note": "市区町村の値だけで、政令指定都市は含まない。清掃、学校給食、守衛、用務員、自動車運転などの仕事をする職員が対象。原表は該当する職員がいない市区町村を0としている。職員が少ない一部の市区町村は秘匿されている。値が0でない市区町村はごく一部。各年4月1日時点の調査。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003133004",
    "cdTab": "570",
    "cdCat01": "70",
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
        "cdTab": "570",
        "cdCat01": "70",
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
  "groupKey": "local-public-employee-skilled-labor-average-salary-national-basis",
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

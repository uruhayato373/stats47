import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retirementAllowanceAllRetireesEducationPrefecture: MetricConfig = {
  "key": "retirement-allowance-all-retirees-education-prefecture",
  "title": "教育公務員（教員など） 全退職者の平均退職手当",
  "description": "定年より前の退職も含めた、地方公共団体の教育公務員の退職手当の1人当たり平均額。",
  "note": "各年4月1日時点の調査。原表は該当する退職者がいない市区町村を0としている。退職者が少ない一部の市区町村は秘匿されている。都道府県の順位は都道府県の職員、市区町村の順位は市区町村の職員の値。市区町村の値は2008年と2013年で、政令指定都市を含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003132972",
    "cdTab": "830",
    "cdCat01": "40",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132972"
  },
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131759",
        "cdTab": "830",
        "cdCat01": "40",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131759"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131760",
        "cdTab": "830",
        "cdCat01": "40",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131760"
      },
      "reason": "主出典の表に無い2008年を、同じ項目を同じ定義で載せた前の回の市区町村の表から補う",
      "entities": [
        "city"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの表は2013年の調査まで"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003132994",
    "cdTab": "830",
    "cdCat03": "40",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132994"
  }
};

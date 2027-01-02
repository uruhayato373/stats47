import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const compulsoryEducationTeacherSpecialAllowance: MetricConfig = {
  "key": "compulsory-education-teacher-special-allowance",
  "title": "教育公務員（教員など） 義務教育等教員特別手当",
  "description": "教員の給与を優遇するための義務教育等教員特別手当の、地方公共団体の教育公務員1人当たりの月額。",
  "note": "2013年は2008年より支給額が大きく下がっている。4月の支給額をその職種の職員全体で平均した額で、受け取っていない職員も含む。各年4月1日時点の調査。教育公務員がいない市区町村も0になっている。職員が少ない一部の市区町村は秘匿されている。都道府県の順位は都道府県の職員、市区町村の順位は市区町村の職員の値。市区町村の値は2008年と2013年で、政令指定都市を含まない。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003132181",
    "cdTab": "350",
    "cdCat01": "40",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132181"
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
        "statsDataId": "0003131757",
        "cdTab": "350",
        "cdCat01": "40",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131757"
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
        "statsDataId": "0003131741",
        "cdTab": "350",
        "cdCat01": "40",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131741"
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
    "statsDataId": "0003132239",
    "cdTab": "350",
    "cdCat01": "40",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132239"
  }
};

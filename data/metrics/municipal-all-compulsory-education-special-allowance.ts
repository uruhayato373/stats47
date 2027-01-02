import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalAllCompulsoryEducationSpecialAllowance: MetricConfig = {
  "key": "municipal-all-compulsory-education-special-allowance",
  "title": "全職種の職員 義務教育等教員特別手当",
  "description": "教員の給与を優遇するための義務教育等教員特別手当の、市区町村の全職種の職員1人当たりの月額。",
  "note": "市区町村の値だけで、政令指定都市は含まない。4月の支給額をその職種の職員全体で平均した額で、受け取っていない職員も含む。各年4月1日時点の調査。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003132239",
    "cdTab": "350",
    "cdCat01": "10",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132239"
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
        "statsDataId": "0003131741",
        "cdTab": "350",
        "cdCat01": "10",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131741"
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retirementAllowancePolicePrefecture: MetricConfig = {
  "key": "retirement-allowance-police-prefecture",
  "title": "警察職 定年退職者の平均退職手当",
  "description": "都道府県の警察職員のうち60歳で定年退職した人の退職手当の1人当たり平均額。",
  "note": "各年4月1日時点の調査。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131759",
    "cdTab": "840",
    "cdCat01": "50",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131759"
  },
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003132972",
        "cdTab": "840",
        "cdCat01": "50",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003132972"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、退職手当の県別の表は2013年の調査までしか無い"
  },
  "entities": [
    "prefecture"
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
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

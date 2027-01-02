import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retirementAllowanceAdminPrefecture: MetricConfig = {
  "key": "retirement-allowance-admin-prefecture",
  "title": "一般行政職 定年退職者 平均退職手当",
  "description": "地方公共団体の一般行政職員のうち60歳で定年退職した人の退職手当の1人当たり平均額。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "external",
    "fetcherKey": "local-public-employee-salary",
    "config": {
      "source": {
        "name": "地方公務員給与実態調査",
        "url": "https://www.soumu.go.jp/main_sosiki/jichi_gyousei/c-gyousei/teiin-kyuuyo02.html"
      }
    },
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.soumu.go.jp/main_sosiki/jichi_gyousei/c-gyousei/teiin-kyuuyo02.html"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2008,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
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
    "cdTab": "840",
    "cdCat03": "30",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132994"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131760",
        "cdTab": "840",
        "cdCat01": "30",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131760"
      },
      "reason": "主出典の表に無い2008年を、同じ項目を同じ定義で載せた前の回の市区町村の表から補う",
      "entities": [
        "city"
      ]
    }
  ],
  "note": "各年4月1日時点の調査。原表は該当する退職者がいない市区町村を0としている。退職者が少ない一部の市区町村は秘匿されている。都道府県の順位は都道府県の職員、市区町村の順位は市区町村の職員の値。市区町村の値は2008年と2013年で、政令指定都市を含まない。"
};

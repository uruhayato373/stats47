import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingCount: MetricConfig = {
  "key": "community-farming-count",
  "title": "集落営農の数",
  "description": "集落を単位に農家が共同で農業に取り組む組織 (集落営農) の数。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。",
  "unit": "集落営農",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001871502",
    "cdCat01": "001",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001871502"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004037853",
    "cdCat02": "1001",
    "areaTables": "community-farming-count-2024",
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004037853"
  },
  "denominator": "none",
  "surveyId": "community-farming-survey",
  "supplementalSources": [
    {
      "years": [
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368789",
        "cdTab": "0100",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368789"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016,
        2017,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368789",
        "cdTab": "0100",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368789"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001922870",
        "cdCat02": "001",
        "areaTables": "community-farming-count-2021",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001922870"
      },
      "reason": "2021年の県の値は、市町村別統計の県の計の行にある。県の表が無い5県は値なし",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015124",
        "cdCat02": "1001",
        "areaTables": "community-farming-count-2022",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015124"
      },
      "reason": "2022年の県の値は、市町村別統計の県の計の行にある。県の表が無い2県は値なし",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119132",
        "cdCat02": "1001",
        "areaTables": "community-farming-count-2023",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119132"
      },
      "reason": "2023年の県の値は、市町村別統計の県の計の行にある。県の表が無い5県は値なし",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004046800",
        "cdCat02": "1001",
        "areaTables": "community-farming-prefecture-2024-organization",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004046800"
      },
      "reason": "2024年の県の値は、県ごとに分かれた表か全国の表にある",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119132",
        "cdCat02": "1001",
        "areaTables": "community-farming-count-2023",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119132"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015124",
        "cdCat02": "1001",
        "areaTables": "community-farming-count-2022",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015124"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001922870",
        "cdCat02": "001",
        "areaTables": "community-farming-count-2021",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001922870"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001898505",
        "cdCat02": "001",
        "areaTables": "community-farming-count-2020",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001898505"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001897390",
        "cdCat02": "001",
        "areaTables": "community-farming-count-2019",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001897390"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2016,
        2017,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003365838",
        "cdCat01": "100",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003365838"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2005,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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

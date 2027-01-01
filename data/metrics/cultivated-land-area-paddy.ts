import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cultivatedLandAreaPaddy: MetricConfig = {
  "isActive": true,
  "key": "cultivated-land-area-paddy",
  "title": "耕地面積",
  "subtitle": "田",
  "unit": "ha",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C310701",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004039028",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "seq-municipality"
    },
    "displayName": "作物統計調査（市町村別データ）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004039028"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "entities": [
        "city"
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001994876",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "seq-municipality"
        },
        "displayName": "作物統計調査（市町村別データ）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001994876"
      },
      "reason": "市町村別の値は1年ごとに別の表で公表される。2021年産の田の耕地面積。"
    },
    {
      "years": [
        2022
      ],
      "entities": [
        "city"
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111964",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "seq-municipality"
        },
        "displayName": "作物統計調査（市町村別データ）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111964"
      },
      "reason": "市町村別の値は1年ごとに別の表で公表される。2022年産の田の耕地面積。"
    },
    {
      "years": [
        2023
      ],
      "entities": [
        "city"
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002112120",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "seq-municipality"
        },
        "displayName": "作物統計調査（市町村別データ）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002112120"
      },
      "reason": "市町村別の値は1年ごとに別の表で公表される。2023年産の田の耕地面積。"
    },
    {
      "years": [
        1965,
        1966,
        1967,
        1968,
        1969,
        1970,
        1971,
        1972,
        1973,
        1974
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001883342",
        "cdCat02": "004",
        "areaTables": "farmland-levee-area",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001883342"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290724",
        "cdCat01": "110",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290724"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};

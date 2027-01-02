import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employeesPrivateEstablishmentEnterpriseCensus: MetricConfig = {
  "isActive": true,
  "key": "employees-private-establishment-enterprise-census",
  "title": "従業者数",
  "subtitle": "民営・事業所・企業統計調査結果",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C2202",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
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
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "supplementalSources": [
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041273",
        "cdCat01": "011",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041273"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041658",
        "cdCat01": "009",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041658"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値が一致することを確認)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040855",
        "cdCat01": "001",
        "cdCat02": "016",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040855"
      },
      "reason": "1994年は事業所名簿整備調査の値を足す"
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040148",
        "cdCat01": "000",
        "cdCat02": "001",
        "cdCat03": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040148"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値と同じ調査の民営の総数)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040667",
        "cdCat01": "000",
        "cdCat02": "005",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040667"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値と同じ調査の民営の総数)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040951",
        "cdCat01": "037",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040951"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値と同じ調査の民営の総数)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041426",
        "cdCat01": "001",
        "cdCat02": "001",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041426"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値と同じ調査の民営の総数)",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003000996",
        "cdCat01": "001",
        "cdCat02": "001",
        "cdCat03": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003000996"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される (県の値と同じ調査の民営の総数)",
      "entities": [
        "city"
      ]
    }
  ],
  "note": "1994年の値は事業所名簿整備調査による。市区町村の2006年以前の値は、調査時点の市区町村の区域で数えた値で、その後に合併した市区町村は合併前の区域。"
};

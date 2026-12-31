import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jaPurchasingSupplyValue: MetricConfig = {
  "key": "ja-purchasing-supply-value",
  "title": "農協の生産資材と生活用品の供給高",
  "description": "総合農協が組合員などに供給した生産資材と生活物資の合計額。",
  "note": "農業協同組合の一斉調査で調べた総合農協の集計。信用事業を行わない専門農協は含まない。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038751",
    "valueScale": 0.00001,
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業協同組合及び同連合会一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038751"
  },
  "denominator": "none",
  "surveyId": "agricultural-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002110910",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002110910"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063249",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063249"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001998629",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001998629"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003,
        2004,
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
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411034",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "cdTab": "0410",
        "cdCat01": "100",
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411034"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2004,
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
      2016,
      2020,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};

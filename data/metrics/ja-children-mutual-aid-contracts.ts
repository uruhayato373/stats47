import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jaChildrenMutualAidContracts: MetricConfig = {
  "key": "ja-children-mutual-aid-contracts",
  "title": "農協のこども共済の保有契約件数",
  "description": "総合農協のこども共済（子どもの学資などに備える共済）の年度末の契約件数。",
  "note": "農業協同組合の一斉調査で調べた総合農協の集計。信用事業を行わない専門農協は含まない。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038749",
    "cdCat02": "1019",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業協同組合及び同連合会一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038749"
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
        "statsDataId": "0002110906",
        "cdCat02": "1019",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002110906"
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
        "statsDataId": "0003406394",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "cdTab": "0130",
        "cdCat01": "110",
        "cdCat02": "140",
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003406394"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001800227",
        "cdCat03": "001",
        "cdCat04": "008",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001800227"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001871916",
        "cdCat02": "001",
        "cdCat03": "008",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001871916"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015647",
        "cdCat02": "1015",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015647"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001998627",
        "cdCat02": "1019",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001998627"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063247",
        "cdCat02": "1019",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063247"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2023
  },
  "yearFormat": "fiscal",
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const departmentSupermarketApparelSales: MetricConfig = {
  "key": "department-supermarket-apparel-sales",
  "title": "百貨店・スーパーの衣料品の販売額",
  "subtitle": "百貨店とスーパーの合計",
  "description": "百貨店とスーパーで1年間に売れた衣料品の金額。",
  "note": "従業者50人以上の店のうち、売り場の面積などの条件を満たす百貨店とスーパーが対象。専門店・コンビニ・通信販売は含まない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004037386",
    "timeScope": "annual",
    "cdCat01": "0101300",
    "cdCat02": "03021000",
    "cdCat03": "01030100",
    "displayName": "商業動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004037386"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026321",
        "cdCat01": "0101300",
        "cdCat02": "03021000",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026321"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004017021",
        "cdCat01": "0101300",
        "cdCat02": "03021000",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004017021"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003458039",
        "cdCat01": "0101300",
        "cdCat02": "03021000",
        "cdCat03": "01030100",
        "timeScope": "annual",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003458039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003419359",
        "cdCat01": "010",
        "cdCat02": "521000",
        "areaTables": "commercial-dynamics-2019",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003419359"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた、県ごとに分かれた年報の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003199628",
        "cdCat01": "010",
        "cdCat02": "521000",
        "areaTables": "commercial-dynamics-2016",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003199628"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた、県ごとに分かれた年報の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2012,
        2013,
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003139795",
        "cdCat01": "010",
        "cdCat02": "030020",
        "areaTables": "commercial-dynamics-2014",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003139795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた、県ごとに分かれた年報の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003140794",
        "cdCat01": "010",
        "cdCat02": "010010",
        "areaTables": "commercial-dynamics-2011",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003140794"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた、県ごとに分かれた年報の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008,
        2009,
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141415",
        "cdCat01": "010",
        "cdCat02": "010010",
        "areaTables": "commercial-dynamics-2010",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141415"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた、県ごとに分かれた年報の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142414",
        "cdCat01": "010",
        "cdCat02": "010010",
        "areaTables": "commercial-dynamics-2009",
        "displayName": "商業動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142414"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた、県ごとに分かれた年報の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2024
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "commercial-dynamics-survey",
  "isActive": true,
};

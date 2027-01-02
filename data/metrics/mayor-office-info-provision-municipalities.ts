import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mayorOfficeInfoProvisionMunicipalities: MetricConfig = {
  "key": "mayor-office-info-provision-municipalities",
  "title": "市町村長の部局が情報を提供した市町村の数",
  "subtitle": "総数",
  "description": "社会教育調査で、市町村長の部局が情報提供を実施した市町村の、都道府県ごとの数です。",
  "note": "都道府県内で実施した市町村の数で、市町村の数が多い都道府県ほど大きくなりやすい値です。調査の前年度1年間の実績で、複数回答の調査です。教育委員会は含みません。",
  "unit": "市町村",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223460",
    "cdCat01": "270",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003223460",
    "cdTab": "040"
  },
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
      2007,
      2010,
      2014
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079784",
        "cdCat01": "270",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079784",
        "cdTab": "040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021816",
        "cdCat01": "190",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021816",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        }
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003101215",
        "cdCat01": "080",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003101215",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        }
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "mayor-office-info-by-system-network-municipalities",
        "label": "情報システムネットワーク"
      },
      {
        "type": "series",
        "metric": "mayor-office-info-by-web-and-social-media-municipalities",
        "label": "ホームページ・SNSなど"
      },
      {
        "type": "series",
        "metric": "mayor-office-info-by-public-relations-paper-municipalities",
        "label": "公共の広報誌"
      },
      {
        "type": "series",
        "metric": "mayor-office-info-by-bulletin-pamphlet-municipalities",
        "label": "機関誌・パンフレット"
      },
      {
        "type": "series",
        "metric": "mayor-office-info-by-bulletin-poster-pamphlet-municipalities",
        "label": "機関紙・ポスターなど"
      },
      {
        "type": "series",
        "metric": "mayor-office-info-by-mass-media-municipalities",
        "label": "放送・新聞など"
      },
      {
        "type": "series",
        "metric": "mayor-office-info-by-briefing-or-visit-municipalities",
        "label": "説明会・訪問"
      },
      {
        "type": "series",
        "metric": "mayor-office-info-by-other-method-municipalities",
        "label": "その他の方法"
      }
    ]
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年度より後の首長部局の情報提供方法の表が無い"
  },
  "denominator": "none",
  "isActive": true
};

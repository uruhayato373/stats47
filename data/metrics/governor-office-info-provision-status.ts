import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governorOfficeInfoProvisionStatus: MetricConfig = {
  "key": "governor-office-info-provision-status",
  "title": "知事の部局の情報提供の実施状況",
  "subtitle": "総数",
  "description": "社会教育調査で、都道府県の知事の部局が情報提供を実施したかを、実施は1、未実施は0で示した値です。",
  "note": "値は実施が1、未実施が0で、多くの都道府県が同じ順位になります。調査の前年度1年間の実績で、複数回答の調査です。教育委員会は含みません。",
  "unit": "団体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223460",
    "cdCat01": "190",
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
        "cdCat01": "190",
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
        "cdCat01": "110",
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
        "cdCat01": "010",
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
        "metric": "governor-office-info-by-system-network",
        "label": "情報システムネットワーク"
      },
      {
        "type": "series",
        "metric": "governor-office-info-by-web-and-social-media",
        "label": "ホームページ・SNSなど"
      },
      {
        "type": "series",
        "metric": "governor-office-info-by-public-relations-paper",
        "label": "公共の広報誌"
      },
      {
        "type": "series",
        "metric": "governor-office-info-by-bulletin-pamphlet",
        "label": "機関誌・パンフレット"
      },
      {
        "type": "series",
        "metric": "governor-office-info-by-bulletin-poster-pamphlet",
        "label": "機関紙・ポスターなど"
      },
      {
        "type": "series",
        "metric": "governor-office-info-by-mass-media",
        "label": "放送・新聞など"
      },
      {
        "type": "series",
        "metric": "governor-office-info-by-briefing-or-visit",
        "label": "説明会・訪問"
      },
      {
        "type": "series",
        "metric": "governor-office-info-by-other-method",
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

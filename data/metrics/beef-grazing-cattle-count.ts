import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beefGrazingCattleCount: MetricConfig = {
  "key": "beef-grazing-cattle-count",
  "title": "放牧されている肉用牛の頭数",
  "description": "放牧をしている飼養者が放牧した肉用牛の頭数。",
  "note": "年の途中に一部の期間だけ放牧した牛を含む。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003274434",
    "cdCat01": "003",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003274434"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003177639",
        "cdCat01": "003",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003177639"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238232",
        "cdCat01": "150",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238232"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218094",
        "cdCat01": "003",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218094"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238232",
        "cdCat01": "150",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238232"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "畜産統計調査の放牧状況の県別の表は2018年調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"from": 2004, "to": 2018},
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

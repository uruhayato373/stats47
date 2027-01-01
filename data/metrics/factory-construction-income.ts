import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryConstructionIncome: MetricConfig = {
  "key": "factory-construction-income",
  "title": "工場の建設業の収入",
  "description": "製造業の事業所が、製造品の出荷のほかに得た建設業の収入額。",
  "note": "2022年からは経済センサス‐活動調査と経済構造実態調査、ほかの年は工業統計調査の値。2021年までは従業者4人以上の事業所、2022年からは従業者3人以下も含む全事業所が対象で、前後をそのまま比べられない。個人経営は2021年から含まない。2016年からの金額は、前の年の1年間の値。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003448108",
    "cdCat02": "03010",
    "cdCat01": "740000",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003448108"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003432896",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003432896"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389981",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389981"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003325910",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325910"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126039",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097802",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097802"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094628",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094628"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080141",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080141"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031350",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031350"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003143837",
        "cdCat02": "03010",
        "cdCat01": "740000",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003143837"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013876",
        "cdCat02": "03010",
        "cdCat01": "750000",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013876"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048572",
        "cdCat02": "20220211000040",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "area",
            "areaName",
            "class"
          ],
          "classCode": "収入額【百万円】"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048572"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004028792",
        "cdCat02": "20230211555800",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "area",
            "areaName",
            "class"
          ],
          "classCode": "収入額【百万円】"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004028792"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004069466",
        "cdCat02": "20240211000040",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "area",
            "areaName",
            "class"
          ],
          "classCode": "収入額【百万円】"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004069466"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004068327",
        "cdCat02": "20250211000040",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "area",
            "areaName",
            "class"
          ],
          "classCode": "収入額【百万円】"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004068327"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2008,
      2009,
      2010,
      2012,
      2013,
      2014,
      2017,
      2018,
      2019,
      2020,
      2022,
      2023,
      2024,
      2025
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

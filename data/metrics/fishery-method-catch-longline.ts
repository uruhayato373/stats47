import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryMethodCatchLongline: MetricConfig = {
  "key": "fishery-method-catch-longline",
  "title": "はえ縄漁業の漁獲量",
  "description": "はえ縄の漁業でとれた量。",
  "note": "魚のほか貝やいかなども含む全部の量。海に面していない8県は対象外。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043247",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1019",
        "1020",
        "1021",
        "1022"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業・養殖業生産統計年報",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043247"
  },
  "denominator": "none",
  "surveyId": "fishery-aquaculture-production",
  "supplementalSources": [
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002118031", "cdCat02": "1001", "axisSum": {"axis": "cat01", "codes": ["1019", "1020", "1021", "1022"]}, "areaTables": "marine-fishery-catch-2022", "displayName": "漁業・養殖業生産統計年報", "url": "https://www.e-stat.go.jp/dbview?sid=0002118031"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002066894", "cdCat02": "1001", "axisSum": {"axis": "cat01", "codes": ["1019", "1020", "1021", "1022"]}, "areaTables": "marine-fishery-catch-2021", "displayName": "漁業・養殖業生産統計年報", "url": "https://www.e-stat.go.jp/dbview?sid=0002066894"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2020], "source": {"kind": "estat", "statsDataId": "0002018313", "cdCat02": "1001", "axisSum": {"axis": "cat01", "codes": ["1019", "1020", "1021", "1022"]}, "areaTables": "marine-fishery-catch-2020", "displayName": "漁業・養殖業生産統計年報", "url": "https://www.e-stat.go.jp/dbview?sid=0002018313"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001803957",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001803957"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003322128",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003322128"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216641",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216641"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003078866",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003078866"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104345",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104345"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105010"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003049133",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003049133"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061290",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061290"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020354",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020354"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003228978",
        "cdTab": "130",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "370",
            "380",
            "390",
            "400"
          ]
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003228978"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003016942",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "28",
            "29",
            "30",
            "31"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003016942"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104305",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "021",
            "022",
            "023",
            "024"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104305"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2003, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2016, 2017, 2018, 2020, 2021, 2022, 2023]},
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

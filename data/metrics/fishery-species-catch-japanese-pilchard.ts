import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisherySpeciesCatchJapanesePilchard: MetricConfig = {
  "key": "fishery-species-catch-japanese-pilchard",
  "title": "マイワシ漁獲量",
  "description": "海の漁業でとれたマイワシの量。",
  "note": "養殖で育てたものは含まない。海に面していない8県は対象外。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043248",
    "cdCat02": "1025",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業・養殖業生産統計年報",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043248"
  },
  "denominator": "none",
  "surveyId": "fishery-aquaculture-production",
  "supplementalSources": [
    {"years": [2022], "source": {"kind": "estat", "statsDataId": "0002118031", "cdCat01": "1001", "cdCat02": "1025", "areaTables": "marine-fishery-catch-2022", "displayName": "漁業・養殖業生産統計年報", "url": "https://www.e-stat.go.jp/dbview?sid=0002118031"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2021], "source": {"kind": "estat", "statsDataId": "0002066894", "cdCat01": "1001", "cdCat02": "1025", "areaTables": "marine-fishery-catch-2021", "displayName": "漁業・養殖業生産統計年報", "url": "https://www.e-stat.go.jp/dbview?sid=0002066894"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2020], "source": {"kind": "estat", "statsDataId": "0002018313", "cdCat01": "1001", "cdCat02": "1025", "areaTables": "marine-fishery-catch-2020", "displayName": "漁業・養殖業生産統計年報", "url": "https://www.e-stat.go.jp/dbview?sid=0002018313"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001803958",
        "cdCat01": "025",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001803958"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003322129",
        "cdCat01": "025",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003322129"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216642",
        "cdCat01": "025",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216642"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1963,
        1965,
        1966,
        1967,
        1968,
        1970,
        1971,
        1972,
        2002,
        2003,
        2004,
        2007,
        2008,
        2009,
        2010,
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003176763",
        "cdCat01": "025",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003176763"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104283",
        "cdCat01": "025",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104283"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005,
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1989
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1987
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1984
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1983
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1982
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1981
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1979
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1978
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1977
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1976
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "cdTab": "130",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1962
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1969
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1956,
        1957,
        1958,
        1959,
        1961,
        1973,
        1974,
        1975,
        1997,
        1998,
        1999,
        2000,
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238633",
        "cdCat01": "0340",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1956, 1957, 1958, 1959, 1960, 1961, 1962, 1963, 1965, 1966, 1967, 1968, 1969, 1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2020, 2021, 2022, 2023]},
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

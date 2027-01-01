import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cherryOrchardArea: MetricConfig = {
  "key": "cherry-orchard-area",
  "title": "さくらんぼの栽培面積",
  "subtitle": "毎年の耕地及び作付面積統計",
  "description": "さくらんぼ (おうとう) の木を植えている園地の面積。実がなる前の若い木の分も含む。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001883662",
    "cdCat02": "014",
    "areaTables": "fruit-orchard-area",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001883662"
  },
  "supplementalSources": [
    {
      "years": [
        1956,
        1957,
        1958,
        1961,
        1962,
        1963,
        1964,
        1983,
        1984,
        1985,
        1986,
        1987,
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003315064",
        "cdTab": "0170",
        "cdCat01": "1040",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003315064"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat の県ごとの累年の表に、2016年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1956, 1957, 1958, 1959, 1960, 1961, 1962, 1963, 1964, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016]},
  "yearFormat": "calendar",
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const driedPersimmonShipment: MetricConfig = {
  "key": "dried-persimmon-shipment",
  "title": "干し柿の出荷量",
  "description": "1年間に出荷された干し柿の量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408759",
    "cdTab": "180",
    "cdCat01": "100",
    "displayName": "特産果樹生産動態等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408759"
  },
  "supplementalSources": [
    {
      "years": [
        1984,
        1986,
        1987,
        1988,
        1991,
        1993,
        1994,
        1995,
        1996,
        1997,
        1999,
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410684",
        "cdTab": "180",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410684"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "special-fruit-production-survey",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat のデータベースの2007年より後の年は、値が0でない県が25に満たず、都道府県の順位にできない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1984, 1986, 1987, 1988, 1991, 1993, 1994, 1995, 1996, 1997, 1999, 2001, 2002, 2003, 2004, 2005, 2006]},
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

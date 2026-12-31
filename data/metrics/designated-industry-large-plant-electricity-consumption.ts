import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const designatedIndustryLargePlantElectricityConsumption: MetricConfig = {
  "key": "designated-industry-large-plant-electricity-consumption",
  "title": "大工場の電力消費量",
  "subtitle": "紙・化学・鉄鋼などの指定業種",
  "description": "紙・パルプ、化学、窯業・土石、鉄鋼、非鉄金属、機械などの指定された業種の大きな事業所が、1年間に使った電力の量。原油の量に換算している。",
  "note": "調査の対象になる業種の一定の規模以上の事業所だけの値で、県内の全部の工場の消費量ではない。",
  "unit": "千kl",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130255",
    "cdCat01": "001",
    "cdCat02": "10080",
    "cdCat03": "004",
    "displayName": "経済産業省特定業種石油等消費動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003130255"
  },
  "denominator": "none",
  "surveyId": "specified-industry-petroleum-consumption",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003099263",
        "cdCat01": "001",
        "cdCat02": "10070",
        "cdCat03": "004",
        "displayName": "経済産業省特定業種石油等消費動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003099263"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003096787",
        "cdCat01": "001",
        "cdCat02": "10060",
        "cdCat03": "004",
        "displayName": "経済産業省特定業種石油等消費動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003096787"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097164",
        "cdCat01": "001",
        "cdCat02": "10050",
        "cdCat03": "004",
        "displayName": "経済産業省特定業種石油等消費動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097164"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003100375",
        "cdCat01": "001",
        "cdCat02": "10040",
        "cdCat03": "004",
        "displayName": "経済産業省特定業種石油等消費動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003100375"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003101152",
        "cdCat01": "001",
        "cdCat02": "10030",
        "cdCat03": "004",
        "displayName": "経済産業省特定業種石油等消費動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003101152"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の特定業種石油等消費統計の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
        "unit": "千kl/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

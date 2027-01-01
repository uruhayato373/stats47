import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalMedicalExpenseInpatient: MetricConfig = {
  "key": "national-medical-expense-inpatient",
  "title": "国民医療費",
  "subtitle": "医科診療・入院",
  "description": "国民医療費のうち、医科診療医療費に分類される入院分の都道府県別推計額。",
  "note": "歯科診療医療費、薬局調剤医療費、入院時食事・生活医療費、訪問看護医療費などは含まない。",
  "unit": "億円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J4005",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356095",
        "cdCat01": "120",
        "displayName": "国民医療費",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356095"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2011,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "億円/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "億円/100km²",
        "decimalPlaces": 2,
      },
      {
        "type": "series",
        "metric": "national-medical-expense-total",
        "label": "総額",
      },
    ],
  },
  "groupKey": "medical-expense",
  "isActive": true,
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryCooperativeShortTermMutualAid: MetricConfig = {
  "key": "fishery-cooperative-short-term-mutual-aid",
  "title": "漁協の短期共済の契約高",
  "description": "沿海の漁協が扱う乗組員の保障や火災の短期共済の、年度内の契約の保障額の合計。",
  "note": "海沿いの地区を持つ出資制の漁業協同組合(沿海地区出資漁協)の集計。海のない県は含まれず、合併で1県1漁協の県もある。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004044076",
    "valueScale": 0.00001,
    "cdCat02": "1035",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004044076"
  },
  "denominator": "none",
  "surveyId": "fishery-cooperative-staff-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002123708",
        "cdCat02": "1035",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002123708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015,
        2016,
        2017,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404529",
        "cdCat01": "120",
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404529"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001996468",
        "cdCat02": "1035",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001996468"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.00001
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002122342",
        "cdCat02": "1035",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002122342"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2018,
      2020,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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

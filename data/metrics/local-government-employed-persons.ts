import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const localGovernmentEmployedPersons: MetricConfig = {
  "key": "local-government-employed-persons",
  "title": "都道府県や市区町村の役所などで働く人の数",
  "description": "国勢調査の就業者のうち、地方公務で働く人の数（産業中分類）。",
  "note": "住んでいる県で数え、自営業主や家族従業者を含む。事業所のある場所で数える従業者数の統計とは一致しない。都道府県や市町村の職員のうち、学校や病院など別の業種に分類される人は含まない。抽出調査票を抜き出して集計した推計値で、人数の少ない県は誤差が大きい。2005年は現在に近い産業分類に組み替えた集計。",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003464346",
    "cdCat01": "0",
    "cdCat02": "00",
    "cdCat04": "0",
    "cdCat03": "98",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003464346"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003209543",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "cdCat05": "3510",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003209543"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085792",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat04": "000",
        "cdCat05": "010",
        "cdCat03": "0100",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085792"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010967",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat02": "350",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010967"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};

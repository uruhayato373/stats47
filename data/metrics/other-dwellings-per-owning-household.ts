import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherDwellingsPerOwningHousehold: MetricConfig = {
  "key": "other-dwellings-per-owning-household",
  "title": "自宅以外に住宅を持つ世帯の平均所有戸数",
  "description": "住宅・土地統計調査の現住居以外の住宅を所有する主世帯が持つ、1世帯当たりの住宅の戸数。",
  "note": "標本調査の推計値。自宅は数えない。貸家や空き家を含む。世帯が住んでいる都道府県で集計する。1998年は、住宅以外の建物に住む世帯なども含む「普通世帯」の値。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021553",
    "cdCat01": "0",
    "cdCat02": "00",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021553"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355459",
        "cdCat01": "0",
        "cdCat02": "00",
        "cdTab": "46-2018",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355459"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003106802",
        "cdCat01": "00000",
        "cdCat05": "00010",
        "cdCat06": "00001",
        "cdCat08": "00009",
        "cdTab": "78",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003106802"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [1998],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081873",
        "cdCat01": "000",
        "cdCat02": "010",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081873"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2003],
      "source": {
        "kind": "estat",
        "statsDataId": "0000082389",
        "cdCat01": "000",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000082389"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {"years": [1998, 2003, 2013, 2018, 2023]},
  "yearFormat": "calendar",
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

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { EstatSource, MetricConfig } from "../../packages/data-configs/src/types";

/** 令和7年国勢調査 移動人口の男女・年齢等集計 (参考表: 不詳補完値)。県と市区町村が同じ表の area 軸にある。 */
const source: EstatSource = {
  "kind": "estat",
  "statsDataId": "0004069907",
  "cdTab": "2025_01",
  "cdCat01": "0",
  "cdCat02": "0",
  "cdCat03": "00",
  "axisRatio": {
    "axis": "cat04",
    "numeratorCodes": ["2", "3"],
    "denominatorCodes": ["1", "2", "3", "4", "5", "6"],
  },
  "displayName": "国勢調査",
  "url": "https://www.e-stat.go.jp/dbview?sid=0004069907",
};

export const residenceUnder5YearsRatio: MetricConfig = {
  "key": "residence-under-5-years-ratio",
  "title": "今の場所に住んで5年未満の人の割合",
  "description": "今の住所に住んでいる期間が5年未満の人が、人口に占める割合。1年未満と1年以上5年未満の合計で、生まれたときから住み続けている人は含まない。同じ市区町村の中で引っ越した人も含む。",
  "note": "令和7年国勢調査（2025年10月1日現在、2026年12月18日公表）の不詳補完値。居住期間などを答えなかった人を総務省が補って集計した参考表で、原数値から計算した割合とは異なる。小数1桁に丸めている。",
  "unit": "％",
  "category": "population",
  "source": source,
  "citySource": source,
  "surveyId": "census",
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2025,
    "to": 2025,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};

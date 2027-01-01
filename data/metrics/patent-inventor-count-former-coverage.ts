import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const patentInventorCountFormerCoverage: MetricConfig = {
  "key": "patent-inventor-count-former-coverage",
  "title": "特許出願の延べ発明者数",
  "subtitle": "日本人によるもの・延べ人数・2015年まで",
  "description": "特許出願の延べ発明者数を都道府県別に比較します。件数や人数は研究の質・事業化成果を示すものではありません。",
  "note": "出願に記載された全発明者の延べ人数で、個人の実人数ではない。2016年からはPCT国際出願の国内移行を含むようになり、今の値とは比べられないため分けて載せている。",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003398338",
    "cdCat01": "100",
    "displayName": "特許庁「特許行政年次報告書」",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003398338"
  },
  "denominator": "none",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "2016年からPCT国際出願の国内移行を集計に含めた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2015
  },
  "yearExclusions": [
    {
      "years": [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
      "kind": "definition-change",
      "reason": "集計の対象の範囲が変わり、載せている年の値と比べられない"
    }
  ],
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
    "isCalculated": false
  },
  "isActive": true
};

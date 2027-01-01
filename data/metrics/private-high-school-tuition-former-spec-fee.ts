import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateHighSchoolTuitionFormerSpecFee: MetricConfig = {
  "key": "private-high-school-tuition-former-spec-fee",
  "title": "私立高校（普通科）の授業料",
  "subtitle": "2000〜2009年の規格・1か月",
  "description": "小売物価統計調査で2009年まで調べていた規格の「私立高校（普通科）の授業料」の年平均。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。2010年に価格の単位が「1か月」から「1か年」に変わったため、今の規格とは分けて載せている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "08031",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "小売物価統計調査で調べる規格や価格の単位が、次の年に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2009
  },
  "yearExclusions": [
    {
      "years": [2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
      "kind": "definition-change",
      "reason": "載せている年とは調べる契約の条件が違い、保険料の水準が続かない。条件ごとに指標を分けている"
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

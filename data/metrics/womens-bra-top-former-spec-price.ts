import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const womensBraTopFormerSpecPrice: MetricConfig = {
  "key": "womens-bra-top-former-spec-price",
  "title": "ランジェリー（カップ付きインナー）の価格",
  "subtitle": "2012〜2024年の規格",
  "description": "小売物価統計調査で2024年まで調べていた規格の「ランジェリー（カップ付きインナー）の価格」の年平均。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。2025年に価格の水準が大きく変わり、調べる商品の規格が変わったとみられるため、今の規格とは分けて載せている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "05361",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "小売物価統計調査で調べる規格や価格の単位が、次の年に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2024
  },
  "yearExclusions": [
    {
      "years": [2001, 2005, 2006, 2008, 2009, 2010, 2011, 2025],
      "kind": "definition-change",
      "reason": "載せている年とは調べる商品の規格や価格の単位が違い、価格の水準が続かない。規格ごとに指標を分けている"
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

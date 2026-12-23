import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const furusatoTaxDeductionCity: MetricConfig = {
  "key": "furusato-tax-deduction-city",
  "title": "ふるさと納税の住民税控除額",
  "subtitle": "市町村民税分・推計値含む",
  "description": "ふるさと納税をした住民の市町村民税（東京23区は特別区民税）から控除された額。市区町村の税収が減る額にあたる。",
  "note": "2026年度課税（2025年1〜12月の寄附）で、2026年6月1日時点の集計。推計値を含む。都道府県民税から控除される分は含まない。税収の減少は地方交付税の計算に反映されるため、この額がそのまま自治体の損失になるわけではない。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "総務省 ふるさと納税に関する現況調査（令和8年度実施）",
    "url": "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/archive/",
    "config": {
      "source": {
        "name": "総務省 ふるさと納税に関する現況調査（令和8年度実施）",
        "url": "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/archive/"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/archive/",
        "url": "https://www.soumu.go.jp/main_content/001085012.xlsx",
        "table": "集計表",
        "valueColumn": "BE列、市区町村の行",
        "dataYear": "2026年度課税（2025暦年寄附分）",
        "accessedAt": "2026-12-24",
        "extraction": "市区町村の行を団体コードで取り出した。原表の小数は丸めていない。",
        "verification": "1,741市区町村の合計が原表の総計と一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-furusato-municipalities.mjs --write-local"
      }
    }
  },
  "entities": [
    "city"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 2026,
    "to": 2026
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "地方税の控除に関する行政実績集計",
  "isActive": true
};

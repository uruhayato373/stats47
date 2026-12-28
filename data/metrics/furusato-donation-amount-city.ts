import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const furusatoDonationAmountCity: MetricConfig = {
  "key": "furusato-donation-amount-city",
  "title": "ふるさと納税受入額",
  "subtitle": "市区町村が受け入れた寄附",
  "description": "市区町村が1年度に受け入れたふるさと納税の寄附の金額。都道府県が受け入れた寄附は含まない。",
  "note": "2008〜2025年度の実績で、最新の2025年度は決算見込。返礼品や送料などの経費を引く前の額で、自治体に残る額ではない。原表の千円単位の値を円に直している。",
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
        "url": "https://www.soumu.go.jp/main_content/001084990.xlsx",
        "table": "各自治体のふるさと納税受入額及び受入件数（平成20年度〜令和7年度） 各団体一覧",
        "valueColumn": "各年度の金額の列（千円）",
        "dataYear": "2008〜2025年度",
        "accessedAt": "2026-12-24",
        "extraction": "市区町村の行を取り出し、受入額の表の団体コードと県名・市区町村名で1対1に対応させた。",
        "verification": "47都道府県の市町村合計と全年度で一致。2025年度は1,741市区町村すべてで受入額の表（円）と一致。",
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
    "from": 2008,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "地方税の控除に関する行政実績集計",
  "isActive": true
};

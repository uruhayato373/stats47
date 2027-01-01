import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const mediaProductionNetValueAdded: MetricConfig = {
  "key": "media-production-net-value-added",
  "title": "映像・音声・文字情報制作業の企業純付加価値額",
  "description": "映像・音声・文字情報制作業の企業純付加価値額を都道府県別に比較します。企業本所所在地別の集計です。",
  "note": "2011年・2015年・2020年の各1年間の経理事項。必要な数値が得られた企業等を本所所在地別に集計し、原則消費税込み。企業全体の主業で分類しているため、事業所所在地別の従業者数と割り算して生産性を作れません。2012年・2016年・2021年の調査を、実績のあった前の年に対応付けています。金額の単位未満四捨五入により県合計と全国値に差があります。日本標準産業分類の中分類41を対象とし、文化産業全体や地域GDPではありません。",
  "unit": "百万円",
  "category": "economy",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004006330",
    "config": {
      "source": {
        "name": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004006330"
      },
      "provenance": {
        "url": "https://www.e-stat.go.jp/dbview?sid=0004006330",
        "pdfUrl": "https://www.stat.go.jp/data/e-census/2021/kekka/pdf/k_outline.pdf",
        "table": "令和3年企業等集計・経理第2表",
        "valueColumn": "261-2021 企業純付加価値額、企業産業中分類41",
        "dataYear": "2020年（2021年調査）",
        "accessedAt": "2026-09-10",
        "apiParameters": {
          "statsDataId": "0004006330",
          "cdTab": "261-2021",
          "cdCat01": "41",
          "cdCat02": "0"
        },
        "extraction": "APIメタデータと観測値のSHA固定。2021年調査の経理対象期間が2020年であることを公式注意書きで確認し、47県を抽出。原単位の数値を保持。",
        "verification": "47県欠測なし、県合計と全国の丸め差、純付加価値額の計算式および粗付加価値額との差を検算。",
        "restore": "node --env-file=apps/web/.env.development --import tsx packages/ops/src/themes/ingest-cultural-industry.mjs --write-local"
      }
    }
  },
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085455",
        "cdTab": "828",
        "cdCat02": "11770",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085455"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003219047",
        "cdTab": "5090",
        "cdCat01": "000",
        "cdCat02": "09780",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003219047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "years": [
      2011,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true,
  "surveyId": "economic-census-activity"
};

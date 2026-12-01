import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalAssessmentJuniorHighMathematicsCorrectRate: MetricConfig = {
  "key": "national-assessment-junior-high-mathematics-correct-rate",
  "title": "中学生の数学平均正答率",
  "subtitle": "公立中学校・3年生",
  "unit": "％",
  "category": "educationsports",
  "note": "全国学力・学習状況調査（2022〜2025年度）における公立中学校3年生の数学の平均正答率。公表表の整数％を用いる。年度ごとに出題内容が異なるため、年度をまたいだ正答率の水準は単純に比べられない（順位か、その年度の全国との差で読む）。既存の academic-achievement-test-average-rate は小中4教科の単純平均であり、本指標は中学校数学のみを対象とする。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "全国学力・学習状況調査 教科正答率 (都道府県別)",
        "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html",
        "license": "文部科学省ウェブサイト利用規約 (政府標準利用規約2.0・CC BY 4.0 互換。NIER著作権ページが同規約に従う旨明記) (https://www.mext.go.jp/b_menu/1351168.htm)。出典を明記しstats47が抽出・集計。"
      },
      "description": "全国学力・学習状況調査（2022〜2025年度）における公立中学校3年生の数学の平均正答率。公表表の整数％を用いる。年度ごとに出題内容が異なるため、年度をまたいだ正答率の水準は単純に比べられない（順位か、その年度の全国との差で読む）。既存の academic-achievement-test-average-rate は小中4教科の単純平均であり、本指標は中学校数学のみを対象とする。",
      "provenance": {
        "openData": {
          "datasetId": "nier-gakuryoku-achievement",
          "version": "2025",
          "table": "junior-achievement",
          "candidate": {
            "metricKey": "national-assessment-junior-high-mathematics-correct-rate",
            "channel": "prefecture-ranking"
          }
        },
        "publicationIndexUrl": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html",
        "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/01_hokkaido/01m_25qs.xlsx",
        "table": "junior-achievement",
        "valueColumn": "平均正答率(％) の都道府県（公立）の値",
        "dataYear": "令和4〜7年度（2022〜2025年度・公立校）",
        "accessedAt": "2026-11-30",
        "extraction": "2022〜2024年度は「実施概況 全国－都道府県（公立）」の全国のPDF（22p/22m・23p/23m・24P/24m の _101.pdf）の1枚目の表、2025年度は県ごとの問題別調査結果xlsx 94本の各教科シート「全体」行から都道府県（公立）の平均正答率を取り出す（packages/ops/src/open-data/ingest-national-assessment.mjs。pdftotext が要る）。stats47による加工。",
        "verification": "PDFのSHA-256はスクリプトの固定値、xlsxは原本の写しの台帳（open-data.snapshots の nier-gakuryoku-achievement 2025）と照合。PDFの47県の加重平均が全国（公立）の値と0.6ポイント以内、xlsxの全国の値が全県のファイルで一致し、2025年度の値が差し替え前の公開値と全県一致することを取り込みが毎回検査する。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-national-assessment.mjs --write-local --out /tmp/national-assessment.json"
      }
    },
    "displayName": "全国学力・学習状況調査 教科正答率 (都道府県別)",
    "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "academic-achievement-survey",
  "isActive": true
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const academicAchievementTestAverageRate: MetricConfig = {
  "key": "academic-achievement-test-average-rate",
  "title": "全国学力テスト平均正答率",
  "subtitle": "公立小学校6年生の国語・算数と公立中学校3年生の国語・数学の平均正答率の単純平均",
  "note": "国立教育政策研究所が公表する都道府県別（公立）の教科別平均正答率から算出。理科は3年に1度の実施のため含めない。年度ごとに出題内容が異なるため、年度をまたいだ正答率の水準は単純に比べられない（順位か、その年度の全国との差で読む）。",
  "description": "文部科学省・国立教育政策研究所『全国学力・学習状況調査』の都道府県別結果のうち、小学校（国語・算数）と中学校（国語・数学）の4教科の平均正答率（％）を単純平均した値。義務教育段階の学力水準を都道府県で比べる指標で、進学率とは別物。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国立教育政策研究所『全国学力・学習状況調査』都道府県別の調査結果（2022〜2025年度）",
        "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html",
        "license": "文部科学省ウェブサイト利用規約（政府標準利用規約2.0・商用可・出典表示必須）",
      },
      "description": "小学校の国語・算数と中学校の国語・数学の都道府県（公立）平均正答率(％)を単純平均",
      "provenance": {
        "publicationIndexUrl": "https://www.nier.go.jp/kaihatsu/zenkokugakuryoku.html",
        "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/01_hokkaido/01p_25q.xlsx",
        "table": "実施概況の「全国－都道府県（公立）」の表（2022〜2024年度）／問題別調査結果の「集計結果」表、分類=全体（2025年度）",
        "valueColumn": "平均正答率(％) の <都道府県名>（公立）列（隣の 全国（公立）列は検算に使う）",
        "dataYear": "令和4〜7年度（2022〜2025年度・公立校）",
        "accessedAt": "2026-11-30",
        "extraction": "2022〜2024年度は「実施概況 全国－都道府県（公立）」の全国のPDF（22p/22m・23p/23m・24P/24m の _101.pdf）の1枚目の表、2025年度は県ごとの問題別調査結果xlsx 94本の各教科シート「全体」行から都道府県（公立）の平均正答率を取り出す（packages/ops/src/open-data/ingest-national-assessment.mjs。pdftotext が要る）。stats47による加工。4教科を単純平均し小数2桁に丸める。",
        "verification": "PDFのSHA-256はスクリプトの固定値、xlsxは原本の写しの台帳（open-data.snapshots の nier-gakuryoku-achievement 2025）と照合。PDFの47県の加重平均が全国（公立）の値と0.6ポイント以内、xlsxの全国の値が全県のファイルで一致し、2025年度の値が差し替え前の公開値と全県一致することを取り込みが毎回検査する。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-national-assessment.mjs --write-local --out /tmp/national-assessment.json",
      },
    },
    "displayName": "国立教育政策研究所「全国学力・学習状況調査」",
    "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2022,
    "to": 2025,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "isActive": true,
};

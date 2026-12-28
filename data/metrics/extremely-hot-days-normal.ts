import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const extremelyHotDaysNormal: MetricConfig = {
  "key": "extremely-hot-days-normal",
  "title": "猛暑日の日数（平年値）",
  "subtitle": "日最高気温35℃以上",
  "unit": "日",
  "category": "landweather",
  "description": "1日の最高気温が35℃以上になる日の、1991〜2020年の平均の年間日数。",
  "note": "1991〜2020年の平年値の年間日数。都道府県庁所在地の気象台（埼玉県は熊谷、滋賀県は彦根）の1地点の値で、県内の全域を代表しない。年の欄は平年値の版（2020年）を表す。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "気象庁「過去の気象データ」平年値（1991〜2020年）",
        "url": "https://www.data.jma.go.jp/stats/data/mdrr/normal/index.html",
        "license": "公共データ利用規約（第1.0版）(https://www.jma.go.jp/jma/kishou/info/coment.html)。出典を明記しstats47が抽出。"
      },
      "description": "地上気象観測の平年値（月・年別）の日最高気温35℃以上の日数の年の値。",
      "provenance": {
        "publicationIndexUrl": "https://www.data.jma.go.jp/stats/data/mdrr/normal/index.html",
        "url": "https://www.data.jma.go.jp/stats/data/mdrr/normal/2020/data/normal_surface.zip",
        "table": "normal_surface/monthly/nml_sfc_m_<地点番号>.csv（47地点）",
        "valueColumn": "要素1300の年の値（0.1日単位）",
        "dataYear": "1991〜2020年の平年値",
        "accessedAt": "2026-12-24",
        "extraction": "地点番号を地点表の名前と照合し、要素の年の値を10で割る（packages/ops/src/open-data/ingest-source-files.mjs）。SHA-256は取得定義のスナップショットで固定。",
        "verification": "東京4.8日・大阪14.5日・京都19.4日・熊谷18.1日・甲府16.9日・札幌0.1日・那覇0.2日が気象庁の平年値の表示と一致。47地点とも月の値の合計が年の値と合う。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric extremely-hot-days-normal --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric extremely-hot-days-normal --src-dir /tmp/stats47-source-files --write-local --out /tmp/extremely-hot-days-normal.json"
      }
    },
    "displayName": "気象庁「過去の気象データ」平年値（1991〜2020年）",
    "url": "https://www.data.jma.go.jp/stats/data/mdrr/normal/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "weather-statistics",
  "isActive": true,
};

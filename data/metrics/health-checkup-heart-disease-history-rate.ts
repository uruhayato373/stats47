import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthCheckupHeartDiseaseHistoryRate: MetricConfig = {
  "key": "health-checkup-heart-disease-history-rate",
  "title": "心臓病の既往がある人の割合",
  "subtitle": "特定健診の受診者（40〜74歳）",
  "unit": "％",
  "category": "socialsecurity",
  "description": "特定健診を受けた40〜74歳の人のうち、医師に心臓病と言われたか治療を受けたことがあると答えた人の割合。",
  "note": "特定健診の質問票で本人が「はい」と答えた割合で、診断記録や患者調査の値ではない。男女・40〜74歳を合算し、年齢調整していない。受診者の住所地の都道府県で数え、判別不可は含めない。健診を受けた人の回答で、全県民の割合ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「第11回NDBオープンデータ」特定健診質問票",
        "url": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000177221_00017.html",
        "license": "公共データ利用規約（第1.0版）(https://www.mhlw.go.jp/chosakuken/index.html)。出典を明記しstats47が集計。"
      },
      "description": "質問5「医師から、心臓病（狭心症、心筋梗塞等）にかかっているといわれたり、治療を受けたことがある」に「はい」と答えた人 ÷（はい＋いいえ）×100。",
      "provenance": {
        "publicationIndexUrl": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000177221_00017.html",
        "url": "https://www.mhlw.go.jp/content/12400000/001711941.zip",
        "table": "08_特定健診_問診項目/標準的な質問票（質問項目５）　都道府県別性年齢階級別分布.xlsx",
        "valueColumn": "男女の中計の「はい」と「いいえ」",
        "dataYear": "2023年度特定健診",
        "accessedAt": "2026-12-24",
        "extraction": "ZIPをSHA-256（95efcf4dc8500954960547e78f195216297d2255aff7d89b401c2f321b0fff69）で固定し、質問5の都道府県別表から47県を取り出す（packages/ops/src/open-data/ingest-source-files.mjs）。秘匿記号があれば停止。",
        "verification": "47県の「はい」「いいえ」の人数（94値）が、同じ表の二次医療圏別の合計と手作業の照合で一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric health-checkup-heart-disease-history-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric health-checkup-heart-disease-history-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/health-checkup-heart-disease-history-rate.json"
      }
    },
    "displayName": "厚生労働省「第11回NDBオープンデータ」特定健診質問票",
    "url": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000177221_00017.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "NDBオープンデータはレセプトと特定健診の行政データの集計で、統計調査ではない",
  "isActive": true,
};

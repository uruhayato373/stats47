import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolStudentsBullyingDisapprovalRate: MetricConfig = {
  "key": "junior-high-school-students-bullying-disapproval-rate",
  "title": "いじめはいけないと思う中学生の割合",
  "subtitle": "全国学力・学習状況調査（公立・中3）",
  "unit": "％",
  "category": "educationsports",
  "description": "公立中学校の3年生のうち、「いじめは、どんな理由があってもいけないことだと思う」に肯定的に答えた人の割合。",
  "note": "公立の中学校3年生の回答が対象で、国立・私立は含まない。質問「いじめは、どんな理由があってもいけないことだと思いますか」の「当てはまる」と「どちらかといえば、当てはまる」の合計。質問紙の回答で、実際の行動を測った値ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省・国立教育政策研究所「令和7年度 全国学力・学習状況調査」回答結果集計[生徒質問調査](公立)",
        "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html",
        "license": "文部科学省ウェブサイト利用規約 (https://www.mext.go.jp/b_menu/1351168.htm)。出典を明記しstats47が抽出・集計。"
      },
      "description": "質問「いじめは、どんな理由があってもいけないことだと思いますか」の選択肢1と2の人数を、回答の集計対象の人数で割った割合（小数第1位）。",
      "provenance": {
        "publicationIndexUrl": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html",
        "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/01_hokkaido/01m_25a.xlsx",
        "table": "回答結果集計表（都道府県ごとの47ファイル）",
        "valueColumn": "質問の件数の行の選択肢1〜4・その他・無回答",
        "dataYear": "2025年度",
        "accessedAt": "2026-12-24",
        "extraction": "47県のファイルを取得定義のスナップショットのSHA-256で照合し、質問文で行を特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "各県の人数の割合と公表の割合が±0.15ポイント、47県を合算した割合と公表の全国（公立）の割合が±0.15ポイントで一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric junior-high-school-students-bullying-disapproval-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric junior-high-school-students-bullying-disapproval-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/junior-high-school-students-bullying-disapproval-rate.json"
      }
    },
    "displayName": "文部科学省・国立教育政策研究所「令和7年度 全国学力・学習状況調査」回答結果集計[生徒質問調査](公立)",
    "url": "https://www.nier.go.jp/25chousakekkahoukoku/factsheet/prefecture_city.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "academic-achievement-survey",
  "isActive": true,
};

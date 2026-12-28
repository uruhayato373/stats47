import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefectureTangibleFixedAssetDepreciationRatio: MetricConfig = {
  "key": "prefecture-tangible-fixed-asset-depreciation-ratio",
  "title": "有形固定資産減価償却率",
  "subtitle": "都道府県の一般会計等",
  "unit": "％",
  "category": "administrativefinancial",
  "description": "都道府県が持つ道路や建物などの資産について、耐用年数に対して減価償却がどこまで進んだかを表す割合。",
  "note": "道路や建物などの有形固定資産（土地を除く）のうち、耐用年数に対して減価償却が進んだ割合。高いほど古い資産が多い目安だが、固定資産台帳の作り方や改修の扱いが団体で違うため、老朽化の度合いをそのまま比べられない。過去の年度は2024年度の資料に載っている値で、福井県の2023年度は前年の資料（60.1%）と異なる（66.6%）。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省「財政状況資料集」（令和6年度）",
        "url": "https://www.soumu.go.jp/iken/zaisei/jyoukyou_shiryou/r06/index.html",
        "license": "公共データ利用規約（第1.0版）(https://www.soumu.go.jp/menu_kyotsuu/policy/tyosaku.html)。出典を明記しstats47が抽出。"
      },
      "description": "各都道府県の財政状況資料集「公会計指標分析・財政指標組合せ分析表」の当該団体値。",
      "provenance": {
        "publicationIndexUrl": "https://www.soumu.go.jp/iken/zaisei/jyoukyou_shiryou/r06/index.html",
        "url": "https://www.soumu.go.jp/main_content/001063376.xlsx",
        "table": "公会計指標分析・財政指標組合せ分析表（47都道府県の47ファイル）",
        "valueColumn": "当該団体値 有形固定資産減価償却率（R02〜R06の列）",
        "dataYear": "2020〜2024年度",
        "accessedAt": "2026-12-24",
        "extraction": "47県のファイルを取得定義のスナップショットのSHA-256で照合し、表の県名を確かめて当該団体値を取り出す（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "2023年度の値を前年の資料集（令和5年度）の47ファイルと手作業で照合し、46県が一致。福井県だけ異なる（今回の版66.6、前年の版60.1）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric prefecture-tangible-fixed-asset-depreciation-ratio --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric prefecture-tangible-fixed-asset-depreciation-ratio --src-dir /tmp/stats47-source-files --write-local --out /tmp/prefecture-tangible-fixed-asset-depreciation-ratio.json"
      }
    },
    "displayName": "総務省「財政状況資料集」（令和6年度）",
    "url": "https://www.soumu.go.jp/iken/zaisei/jyoukyou_shiryou/r06/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2024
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
  "surveyScopeReason": "財政状況資料集は地方公共団体の財務書類で、統計調査ではない",
  "isActive": true,
};

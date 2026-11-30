import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodSelfSufficiencyRateCalorie: MetricConfig = {
  "key": "food-self-sufficiency-rate-calorie",
  "title": "食料自給率（カロリーベース）",
  "unit": "％",
  "category": "agriculture",
  "note": "農林水産省の都道府県別食料自給率（カロリーベース・年度）。2024年度は概算値、2023年度以前は確定値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「都道府県別食料自給率」",
        "url": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/zikyu_10.html",
        "license": "公共データ利用規約（第1.0版）(https://www.maff.go.jp/j/use/link.html)。出典を明記しstats47が抽出・集計。"
      },
      "description": "「平成10年度以降の都道府県別自給率の推移」のカロリーベースの都道府県別の値。",
      "provisionalYears": ["2024"],
      "provenance": {
        "openData": {
          "datasetId": "maff-prefecture-food-self-sufficiency",
          "version": "fy2024-provisional",
          "table": "calorie-confirmed"
        },
        "publicationIndexUrl": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/zikyu_10.html",
        "url": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/attach/xls/zikyu_10-7.xlsx",
        "table": "HP（カロリー推移）",
        "valueColumn": "年度の列（2008〜2024年度）の47都道府県の行（％、公表の整数）",
        "dataYear": "2008〜2023年度は確定値、2024年度（令和6年度）は概算値",
        "accessedAt": "2026-11-24",
        "extraction": "非公開R2の原本manifestと原本をSHA-256照合して復元し、fetch recipeの calorie-confirmed・calorie-provisional に正規化して2008〜2024年度の47県を取り出す（packages/ops/src/open-data/ingest-food-self-sufficiency.mjs）。",
        "verification": "原本のSHA-256は354cc84ed26267de1067c06318e4e24f91786408c70f2bfe05bd6a03646b4890（38,202 bytes）。差し替え前の公開値（社会・人口統計体系 0000010109 I3301、2008〜2021年度の47県658値）と全件一致することを取り込みが毎回検査する。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-food-self-sufficiency.mjs --write-local --out /tmp/food-self-sufficiency.json（非公開R2から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "農林水産省「都道府県別食料自給率」",
    "url": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/zikyu_10.html"
  },
  "surveyId": "prefectural-food-self-sufficiency",
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2008,
    "to": 2024,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  },
  "isActive": true,
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodSelfSufficiencyRateProduction: MetricConfig = {
  "key": "food-self-sufficiency-rate-production",
  "title": "生産額ベースの食料自給率",
  "unit": "％",
  "category": "agriculture",
  "description": "県民に供給される食料の生産額のうち、県内で生産された分の割合。",
  "note": "食料の生産額を消費仕向額で割った農林水産省の都道府県別の値（年度）。2024年度は概算値。価格の高い品目が多い県ほど高く出るので、カロリーベースとは順位が違う。2020〜2022年度は2025年10月に訂正された値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「都道府県別食料自給率」",
        "url": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/zikyu_10.html",
        "license": "公共データ利用規約（第1.0版）(https://www.maff.go.jp/j/use/link.html)。出典を明記しstats47が抽出。"
      },
      "description": "「平成10年度以降の都道府県別自給率の推移」の生産額ベースの都道府県別の値。",
      "provisionalYears": [
        "2024"
      ],
      "provenance": {
        "publicationIndexUrl": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/zikyu_10.html",
        "url": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/attach/xls/zikyu_10-7.xlsx",
        "table": "HP（生産額推移）",
        "valueColumn": "年度の列（1998〜2024年度）の47都道府県の行",
        "dataYear": "1998〜2023年度は確定値、2024年度は概算値",
        "accessedAt": "2026-12-24",
        "extraction": "列見出しの年度と行の県名を確かめて47県を取り出す（packages/ops/src/open-data/ingest-source-files.mjs）。SHA-256は354cc84ed26267de1067c06318e4e24f91786408c70f2bfe05bd6a03646b4890。",
        "verification": "別の公表物「都道府県別食料自給率（令和6年度概算値、令和5年度確定値）」（zikyu_10-20.pdf）の2023・2024年度の生産額ベースと、47県94値を手作業で照合して一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric food-self-sufficiency-rate-production --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric food-self-sufficiency-rate-production --src-dir /tmp/stats47-source-files --write-local --out /tmp/food-self-sufficiency-rate-production.json"
      }
    },
    "displayName": "農林水産省「都道府県別食料自給率」",
    "url": "https://www.maff.go.jp/j/zyukyu/zikyu_ritu/zikyu_10.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1998,
    "to": 2024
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
    "isCalculated": false
  },
  "surveyId": "prefectural-food-self-sufficiency",
  "isActive": true,
};

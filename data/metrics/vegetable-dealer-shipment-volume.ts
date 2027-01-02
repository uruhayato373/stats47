import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vegetableDealerShipmentVolume: MetricConfig = {
  "key": "vegetable-dealer-shipment-volume",
  "title": "産地の業者が出荷した野菜の量",
  "unit": "t",
  "category": "agriculture",
  "description": "産地で農家から野菜を買い集める業者が出荷した野菜の重さ。",
  "note": "5年ごとの調査。数値が少数の組織に限られる県は公表されず、順位に入らない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「青果物・花き集出荷機構調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "産地の業者が出荷した野菜の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000005145001",
        "table": "青果物集出荷機構調査報告_1_野菜主要品目別、組織種類別組織数・出荷量累年統計 野菜計_北海道（平成３年～平成18年）",
        "valueColumn": "集出荷業者/任意組合/出荷量/100t",
        "dataYear": "1991〜2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500242 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric vegetable-dealer-shipment-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric vegetable-dealer-shipment-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/vegetable-dealer-shipment-volume.json"
      }
    },
    "displayName": "農林水産省「青果物・花き集出荷機構調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242"
  },
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "青果物・花き集出荷機構調査の県別の表は2006年の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1991, 1996, 2001, 2006]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "produce-flower-shipping-organization-survey",
  "isActive": false
};

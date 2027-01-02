import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vegetableShipmentToDirectSaleVolume: MetricConfig = {
  "key": "vegetable-shipment-to-direct-sale-volume",
  "title": "農協や業者が消費者に直接売った野菜の量",
  "unit": "t",
  "category": "agriculture",
  "description": "農協・任意組合・集荷業者などが、消費者に直接売った野菜の重さ。",
  "note": "5年ごとの調査。出荷を仕事にする農協・任意組合・集荷業者・産地の集荷市場が扱った分で、農家が自分で市場に出した分は含まない。数値が少数の組織に限られる県は公表されず、順位に入らない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「青果物・花き集出荷機構調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "農協や業者が消費者に直接売った野菜の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007397761",
        "table": "青果物都道府県別統計表_2-1_品目別の出荷先別組織数及び出荷量 野菜_野菜計",
        "valueColumn": "ア野菜計/消費者への直接販売/出荷量",
        "dataYear": "2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500242 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric vegetable-shipment-to-direct-sale-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric vegetable-shipment-to-direct-sale-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/vegetable-shipment-to-direct-sale-volume.json"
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
    "from": 2006,
    "to": 2006
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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

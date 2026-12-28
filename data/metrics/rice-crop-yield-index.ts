import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceCropYieldIndex: MetricConfig = {
  "key": "rice-crop-yield-index",
  "title": "水稲の作況単収指数",
  "unit": "指数",
  "category": "agriculture",
  "description": "その年の水稲の10a当たり収量を、平均収量を100として表した指数。",
  "note": "その年の10a当たり収量を、10a当たり平均収量を100として表した値（年産）。収量は生産者が使うふるい目幅で選別した玄米が基準。2019年産以前は1.70mmのふるい目幅が基準の別の系列なので載せていない。2024年産まで公表された作況指数（平年収量との比）とは別の指標。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「作物統計調査」収穫量累年統計 水稲",
        "url": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/sakkyou_kome/",
        "license": "公共データ利用規約（第1.0版）(https://www.maff.go.jp/j/use/link.html)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の水稲の累年表の「作況単収指数」。",
      "provenance": {
        "publicationIndexUrl": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/sakkyou_kome/",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040433904&fileKind=0",
        "table": "水稲の収穫量累年統計（全国と47都道府県の48ファイル。例は北海道）",
        "valueColumn": "作況単収指数",
        "dataYear": "2020〜2025年産",
        "accessedAt": "2026-12-24",
        "extraction": "水稲の作付面積の指標と同じ48ファイルをSHA-256で固定し、見出しを確かめて作況単収指数の列を取り出す（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47県×6年の282値が、同じ表の10a当たり収量÷10a当たり平均収量×100と丸めの範囲で一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric rice-crop-yield-index --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric rice-crop-yield-index --src-dir /tmp/stats47-source-files --write-local --out /tmp/rice-crop-yield-index.json"
      }
    },
    "displayName": "農林水産省「作物統計調査」収穫量累年統計 水稲",
    "url": "https://www.maff.go.jp/j/tokei/kouhyou/sakumotu/sakkyou_kome/"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "custom",
    "divergingMidpointValue": 100,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "crop-statistics",
  "isActive": true,
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishingBoatAnglingJapaneseFlyingSquidCatch: MetricConfig = {
  "key": "fishing-boat-angling-japanese-flying-squid-catch",
  "title": "遊漁船の客が釣ったスルメイカの量",
  "unit": "t",
  "category": "tourism",
  "description": "遊漁船業者の案内で海釣りをした客が1年間に釣ったスルメイカの重さ。",
  "note": "海に面した39都道府県だけの調査で、釣った量が少ない県は0になる。岸からの釣りや自分の船での釣りは含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「遊漁採捕量調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00502002",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "遊漁船の客が釣ったスルメイカの量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00502002",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002951730",
        "table": "参考表_1_≪参考表≫_都道府県別魚種別遊漁採捕量",
        "valueColumn": "1都道府県別魚種別遊漁採捕量/単位:t/するめいか",
        "dataYear": "2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00502002 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishing-boat-angling-japanese-flying-squid-catch --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishing-boat-angling-japanese-flying-squid-catch --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fishing-boat-angling-japanese-flying-squid-catch.json"
      }
    },
    "displayName": "農林水産省「遊漁採捕量調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00502002"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "遊漁採捕量調査の県別の表は2008年の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2008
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
  "surveyId": "recreational-fishing-catch-survey",
  "isActive": false
};

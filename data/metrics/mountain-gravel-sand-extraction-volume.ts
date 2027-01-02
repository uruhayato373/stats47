import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mountainGravelSandExtractionVolume: MetricConfig = {
  "key": "mountain-gravel-sand-extraction-volume",
  "title": "山で採取した砂利・砂の量",
  "unit": "m³",
  "category": "miningindustry",
  "description": "県内の山で業者が採取した砂利・砂・玉石などの1年度の量。",
  "note": "岩を砕いて作る砕石は別の統計で、ここには含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省・国土交通省「砂利採取業務状況報告書集計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550605",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "山で採取した砂利・砂の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550605",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040420305",
        "table": "令和5年度砂利採取業務状況報告書集計表_調査結果",
        "valueColumn": "採取量合計/m3",
        "dataYear": "2018〜2023年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550605.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mountain-gravel-sand-extraction-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mountain-gravel-sand-extraction-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/mountain-gravel-sand-extraction-volume.json"
      }
    },
    "displayName": "経済産業省・国土交通省「砂利採取業務状況報告書集計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550605"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "この集計の最も新しい回が2023年度である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2023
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
  "surveyId": "gravel-extraction-report",
  "isActive": false
};

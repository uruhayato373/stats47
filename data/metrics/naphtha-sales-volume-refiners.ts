import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const naphthaSalesVolumeRefiners: MetricConfig = {
  "key": "naphtha-sales-volume-refiners",
  "title": "ナフサの販売量",
  "subtitle": "石油元売りの販売分",
  "unit": "kl",
  "category": "energy",
  "description": "石油製品を作る会社と輸入する会社が、都道府県ごとに1年間に販売したナフサの量。ナフサはプラスチックなどの原料になる石油製品である。",
  "note": "石油化学の工場がある県に集まり、販売の記録が無い県は0とした。石油製品を作る会社と輸入する会社の販売分だけを数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「経済産業省生産動態統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00551020",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ナフサの販売量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00551020",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031374133",
        "table": "資源・エネルギー統計年報_年報",
        "valueColumn": "燃料油/ナフサ",
        "dataYear": "2007〜2012年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00551020.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric naphtha-sales-volume-refiners --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric naphtha-sales-volume-refiners --src-dir /tmp/stats47-estat-files --write-local --out /tmp/naphtha-sales-volume-refiners.json"
      }
    },
    "displayName": "経済産業省「経済産業省生産動態統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00551020"
  },
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "この調査の年報の表計算ファイルで都道府県別の販売を載せた回は、2012年が e-Stat で最後である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2007, 2010, 2011, 2012]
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
  "surveyId": "industrial-production-statistics",
  "isActive": false
};

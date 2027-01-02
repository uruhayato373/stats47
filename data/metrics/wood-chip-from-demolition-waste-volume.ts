import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodChipFromDemolitionWasteVolume: MetricConfig = {
  "key": "wood-chip-from-demolition-waste-volume",
  "title": "建物の解体材や廃材からつくる木材チップの量",
  "unit": "千t",
  "category": "agriculture",
  "description": "建物を壊したときに出る解体材や廃材を原料にして、1年間に生産した木材チップの量。",
  "note": "木材需給報告書の値。木材チップ工場（製材工場などとの兼営を含む）が対象。2003年以前は体積で調べていたので載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "建物の解体材や廃材からつくる木材チップの量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031324656",
        "table": "都道府県別、地域別、月別統計_2-3-2_木材産業の動向 木材チップ製造業_木材チップ生産量_針葉樹・広葉樹別、入手区分別生産量",
        "valueColumn": "合計/解体材・廃材/他の工場/から購入/したもの",
        "dataYear": "2004〜2014年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500219.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wood-chip-from-demolition-waste-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wood-chip-from-demolition-waste-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/wood-chip-from-demolition-waste-volume.json"
      }
    },
    "displayName": "農林水産省「木材需給報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219"
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "この表の形で e-Stat にある表計算ファイルは2014年の木材需給報告書が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2014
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
  "surveyId": "wood-supply-demand-report",
  "isActive": false
};

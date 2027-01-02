import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const layerHenInspectionBirdCount: MetricConfig = {
  "key": "layer-hen-inspection-bird-count",
  "title": "食鳥検査を受けた成鶏の羽数",
  "unit": "羽",
  "category": "agriculture",
  "description": "卵を産み終えた鶏など、食肉にする前の検査を受けた成鶏の数。",
  "note": "小規模の認定処理場の分は含まない。処理場のある県で数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「食肉検査等情報還元調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "食鳥検査を受けた成鶏の羽数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040513219",
        "table": "7-1_第7-1表 食鳥検査羽数",
        "valueColumn": "成鶏",
        "dataYear": "2002〜2025年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450192.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric layer-hen-inspection-bird-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric layer-hen-inspection-bird-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/layer-hen-inspection-bird-count.json"
      }
    },
    "displayName": "厚生労働省「食肉検査等情報還元調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は、2025年度の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "meat-inspection-survey",
  "isActive": false
};

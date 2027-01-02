import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateWoodenNonresidentialBuildingStockFloorArea: MetricConfig = {
  "key": "private-wooden-nonresidential-building-stock-floor-area",
  "title": "住宅以外の民間の木造の建物の延べ床面積",
  "unit": "万m²",
  "category": "construction",
  "description": "県内にある会社などの木造の建物のうち、住宅以外のものの延べ床面積。",
  "note": "会社などが持つ、住宅以外の建物の延べ床面積の総量を推計したもの。国や自治体の建物は含まない。各年1月1日現在。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建築物ストック統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "住宅以外の民間の木造の建物の延べ床面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031757154",
        "table": "法人等の非住宅建築物",
        "valueColumn": "合計",
        "dataYear": "2008〜2013年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600940 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric private-wooden-nonresidential-building-stock-floor-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric private-wooden-nonresidential-building-stock-floor-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/private-wooden-nonresidential-building-stock-floor-area.json"
      }
    },
    "displayName": "国土交通省「建築物ストック統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940"
  },
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "県別の集計は2013年が最新。以降の年は全国の値だけが公表されている"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2008, 2013]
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
  "surveyId": "building-stock-statistics",
  "isActive": false
};

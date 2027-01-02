import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceShippedVolume: MetricConfig = {
  "key": "rice-shipped-volume",
  "title": "米の出荷量",
  "unit": "t",
  "category": "agriculture",
  "description": "その年にとれた米のうち、農家が農協や業者などに出荷した量。",
  "note": "2007年からの値は千トン単位で公表されている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「食糧統計年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "米の出荷量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007722668",
        "table": "検査・出荷編_3_都道府県別出荷実績（平成20年産）",
        "valueColumn": "合計",
        "dataYear": "2004〜2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500310 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-shipped-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-shipped-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rice-shipped-volume.json"
      }
    },
    "displayName": "農林水産省「食糧統計年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "食糧統計年報の県別の表は2008年度の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2008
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
  "surveyId": "food-supply-statistics-yearbook",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceBusinessRegistrationCount: MetricConfig = {
  "key": "rice-business-registration-count",
  "title": "米の出荷・販売の届け出をした事業者の数",
  "unit": "件",
  "category": "agriculture",
  "description": "米を年に20精米トン以上出荷または販売するため、国に届け出た事業者の数。",
  "note": "3月31日現在の数。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「食糧統計年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "米の出荷・販売の届け出をした事業者の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007722760",
        "table": "その他編_2_米穀の出荷又は販売の届出事業者数（平成21年3月31日現在）",
        "valueColumn": "(単位:人)/届出事業者数",
        "dataYear": "2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500310 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-business-registration-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-business-registration-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rice-business-registration-count.json"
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
  "surveyId": "food-supply-statistics-yearbook",
  "isActive": false
};

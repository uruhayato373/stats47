import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manureCompostFarmProducerCount: MetricConfig = {
  "key": "manure-compost-farm-producer-count",
  "title": "家畜ふん堆肥などを作る農家の数",
  "unit": "業者",
  "category": "agriculture",
  "description": "家畜のふん尿を原料に、堆肥などの特殊肥料を生産して調査に回答した農家の数。",
  "note": "回答があった生産業者だけを集計した値で、県内のすべての生産業者の合計ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農業農村地域資源・環境総合調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500243",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "家畜ふん堆肥などを作る農家の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500243",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000004857277",
        "table": "自家発生の家畜排せつ物の利用状況_1_回答が得られた生産業者数及び特殊肥料の生産状況（都道府県別）",
        "valueColumn": "農家",
        "dataYear": "2004年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500243 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric manure-compost-farm-producer-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric manure-compost-farm-producer-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/manure-compost-farm-producer-count.json"
      }
    },
    "displayName": "農林水産省「農業農村地域資源・環境総合調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500243"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "家畜排せつ物から作る特殊肥料の生産の県別の表は2004年度の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2004
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "rural-resources-environment-survey",
  "isActive": false
};

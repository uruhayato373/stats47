import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const longTermCareConsumerCoopCount: MetricConfig = {
  "key": "long-term-care-consumer-coop-count",
  "title": "介護保険のサービスを行う生協の数",
  "unit": "組合",
  "category": "commercial",
  "description": "訪問介護などの介護保険のサービスを行う生協の数。",
  "note": "生協の事務所がある県で数える。全国の数には県に分けていない生協があり、県別の合計より多い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「消費生活協同組合（連合会）実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450321",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "介護保険のサービスを行う生協の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450321",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040460940",
        "table": "1-9-2_都道府県別実施状況（組合種別・連合会、サービス別）",
        "valueColumn": "介護保険等(介護予防含む)/実施数",
        "dataYear": "2021〜2025年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450321.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric long-term-care-consumer-coop-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric long-term-care-consumer-coop-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/long-term-care-consumer-coop-count.json"
      }
    },
    "displayName": "厚生労働省「消費生活協同組合（連合会）実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450321"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は、2025年度の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2025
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
  "surveyId": "consumer-cooperative-survey",
  "isActive": false
};

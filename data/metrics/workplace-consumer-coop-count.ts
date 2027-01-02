import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workplaceConsumerCoopCount: MetricConfig = {
  "key": "workplace-consumer-coop-count",
  "title": "職場や大学の生協の数",
  "unit": "組合",
  "category": "commercial",
  "description": "会社や官公庁、学校などに通う人が組合員になる生協（職域生協）のうち、活動している生協の数。",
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
      "description": "職場や大学の生協の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450321",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040460892",
        "table": "1-1-1_組合数（都道府県、組合種類・連合会、活動状況、供給高・共済掛金等収入、経常剰余金別）",
        "valueColumn": "職域/活動中",
        "dataYear": "2002〜2025年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450321.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric workplace-consumer-coop-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric workplace-consumer-coop-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/workplace-consumer-coop-count.json"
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
    "years": [2002, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2021, 2022, 2023, 2024, 2025]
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

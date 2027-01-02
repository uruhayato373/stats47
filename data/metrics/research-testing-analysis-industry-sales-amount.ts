import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const researchTestingAnalysisIndustrySalesAmount: MetricConfig = {
  "key": "research-testing-analysis-industry-sales-amount",
  "title": "研究開発支援検査分析業の年間売上高",
  "subtitle": "特定サービス産業実態調査",
  "unit": "百万円",
  "category": "commercial",
  "description": "県内にある材料の分析や製品の検査などを請け負う研究開発支援検査分析業の事業所の、1年間のその業務の売上高。",
  "note": "事業所のある県で数えた値。事業所が少ない県は数字が伏せられ、値が無いことがある。経済センサスなど、ほかの調査の値とは調べる範囲が違うので比べられない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「特定サービス産業実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "研究開発支援検査分析業の年間売上高の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002232330",
        "table": "25 研究開発支援検査分析業_2_データ",
        "valueColumn": "年間売上高/従業者数/(百万円)",
        "dataYear": "2000〜2003年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550040 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric research-testing-analysis-industry-sales-amount --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric research-testing-analysis-industry-sales-amount --src-dir /tmp/stats47-estat-files --write-local --out /tmp/research-testing-analysis-industry-sales-amount.json"
      }
    },
    "displayName": "経済産業省「特定サービス産業実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040"
  },
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "この業種の県別の表は、e-Stat では2003年の調査が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2000, 2003]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "specified-service-industries-survey",
  "isActive": false
};

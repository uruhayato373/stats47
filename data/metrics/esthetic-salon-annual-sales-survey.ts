import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const estheticSalonAnnualSalesSurvey: MetricConfig = {
  "key": "esthetic-salon-annual-sales-survey",
  "title": "特定サービス産業実態調査のエステサロンの年間売上高",
  "unit": "百万円",
  "category": "commercial",
  "description": "県内のエステティック業の事業所の1年間の売上高。",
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
      "description": "特定サービス産業実態調査のエステサロンの年間売上高の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002232373",
        "table": "30 エステティック業_2_データ",
        "valueColumn": "事業所数、従業者数及び年間売上高/年間売上高/従業者数/(百万円)",
        "dataYear": "2002年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550040 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric esthetic-salon-annual-sales-survey --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric esthetic-salon-annual-sales-survey --src-dir /tmp/stats47-estat-files --write-local --out /tmp/esthetic-salon-annual-sales-survey.json"
      }
    },
    "displayName": "経済産業省「特定サービス産業実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040"
  },
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "この業種の県別の表は、e-Stat では2002年の調査が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2002
  },
  "yearFormat": "calendar",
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
  "surveyId": "specified-service-industries-survey",
  "isActive": false
};

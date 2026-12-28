import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolGraduateJobPlacementRate: MetricConfig = {
  "key": "high-school-graduate-job-placement-rate",
  "title": "高校卒業者の就職率",
  "subtitle": "就職を希望した人のうち",
  "unit": "％",
  "category": "educationsports",
  "description": "高校を卒業した人のうち、就職を希望した人に対する、就職した人の割合。",
  "note": "2026年3月に卒業した人の、3月末の値。進学した人は分母に含まない。県外に就職した人を含む。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「高等学校卒業（予定）者の就職（内定）状況に関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400303",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の就職者数を、就職希望者数で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400303",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040456727",
        "table": "令和8年3月高等学校卒業者の就職状況（男子＋女子）",
        "valueColumn": "就職者数の計 ÷ 就職希望者数の計",
        "dataYear": "2025年度（2026年3月卒業）",
        "accessedAt": "2026-12-24",
        "extraction": "原本をSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の合計が、就職希望者数と就職者数の両方で公表の計と一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric high-school-graduate-job-placement-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric high-school-graduate-job-placement-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/high-school-graduate-job-placement-rate.json"
      }
    },
    "displayName": "文部科学省「高等学校卒業（予定）者の就職（内定）状況に関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400303"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "high-school-graduate-employment-survey",
  "isActive": true,
};

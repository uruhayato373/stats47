import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const veterinaryNurseGraduateClinicEmploymentCount: MetricConfig = {
  "key": "veterinary-nurse-graduate-clinic-employment-count",
  "title": "動物病院に就職した愛玩動物看護師の養成所の卒業者の数",
  "unit": "人",
  "category": "educationsports",
  "description": "愛玩動物看護師の養成所の卒業者のうち、動物病院などの動物診療施設に就職した人の数。",
  "note": "養成所のある県で数え、大学は含まない。2023年と2024年は、人数が少なく伏せられた県を順位に入れていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省・農林水産省「愛玩動物看護師就職状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650411",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "動物病院に就職した愛玩動物看護師の養成所の卒業者の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00650411",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040533922",
        "table": "全体版_調査結果（令和８年愛玩動物看護師就職状況等調査）（環境省）",
        "valueColumn": "動物診療施設",
        "dataYear": "2023〜2026年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00650411.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric veterinary-nurse-graduate-clinic-employment-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric veterinary-nurse-graduate-clinic-employment-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/veterinary-nurse-graduate-clinic-employment-count.json"
      }
    },
    "displayName": "環境省・農林水産省「愛玩動物看護師就職状況等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650411"
  },
  "seriesEnd": {
    "lastYear": 2026,
    "reason": "この調査の統計表は、2026年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2026
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "veterinary-nurse-employment-survey",
  "isActive": false
};

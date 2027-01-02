import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const veterinaryGraduatePetClinicEmploymentCount: MetricConfig = {
  "key": "veterinary-graduate-pet-clinic-employment-count",
  "title": "動物病院に就職した獣医学生の数",
  "unit": "人",
  "category": "educationsports",
  "description": "大学の獣医学の課程を卒業した学生のうち、犬や猫などの愛玩動物を診る動物病院に就職した人の数。",
  "note": "2026年3月末時点の値。大学のある県で数え、獣医学の課程がある大学が無い県は順位に入れていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「獣医学生就職状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500907",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "動物病院に就職した獣医学生の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500907",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040530147",
        "table": "獣医学生就職状況調査_1-1_就職先職種別就職状況（令和８年３月末時点）_男女計",
        "valueColumn": "動物診療施設/愛玩動物関係/人",
        "dataYear": "2026年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500907.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric veterinary-graduate-pet-clinic-employment-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric veterinary-graduate-pet-clinic-employment-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/veterinary-graduate-pet-clinic-employment-count.json"
      }
    },
    "displayName": "農林水産省「獣医学生就職状況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500907"
  },
  "seriesEnd": {
    "lastYear": 2026,
    "reason": "表計算ファイルの統計表は2026年の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2026,
    "to": 2026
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
  "surveyId": "veterinary-student-employment-survey",
  "isActive": false
};

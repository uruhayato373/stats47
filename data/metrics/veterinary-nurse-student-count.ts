import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const veterinaryNurseStudentCount: MetricConfig = {
  "key": "veterinary-nurse-student-count",
  "title": "愛玩動物看護師の養成所で学ぶ学生の数",
  "unit": "人",
  "category": "educationsports",
  "description": "動物病院で獣医師を助ける国家資格「愛玩動物看護師」の養成所に在籍する学生の数。",
  "note": "毎年4月1日現在の値。専門学校などの養成所のある県で数え、大学は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省・農林水産省「愛玩動物看護師就職状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650411",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "愛玩動物看護師の養成所で学ぶ学生の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00650411",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040533922",
        "table": "全体版_調査結果（令和８年愛玩動物看護師就職状況等調査）（環境省）",
        "valueColumn": "全学年計",
        "dataYear": "2023〜2026年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00650411.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric veterinary-nurse-student-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric veterinary-nurse-student-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/veterinary-nurse-student-count.json"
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
  "surveyId": "veterinary-nurse-employment-survey",
  "isActive": false
};

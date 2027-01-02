import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicAssistanceMedicalOutpatientCostPerClaim: MetricConfig = {
  "key": "public-assistance-medical-outpatient-cost-per-claim",
  "title": "生活保護の医療の通院1件当たりの医療費",
  "subtitle": "政令市・中核市の分を除く",
  "unit": "円",
  "category": "socialsecurity",
  "description": "生活保護の医療扶助で通院した人の、明細書1件（1人の1か月分）当たりの医療費。",
  "note": "指定都市と中核市の分は含まないため、県全体の値ではない。毎年6月に審査した1か月分の値。診療報酬の点数を1点10円で円に直した。薬局で受け取る薬の費用は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「医療扶助実態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450313",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "生活保護の医療の通院1件当たりの医療費の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450313",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040478354",
        "table": "結果の概要のデータファイル",
        "valueColumn": "入院外/1件当たり点数/(点)",
        "dataYear": "2011〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450313.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-assistance-medical-outpatient-cost-per-claim --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-assistance-medical-outpatient-cost-per-claim --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-assistance-medical-outpatient-cost-per-claim.json"
      }
    },
    "displayName": "厚生労働省「医療扶助実態統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450313"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は、2025年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2025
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
  "surveyId": "medical-assistance-statistics",
  "isActive": false
};

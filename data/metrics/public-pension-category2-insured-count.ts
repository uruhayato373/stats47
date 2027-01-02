import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicPensionCategory2InsuredCount: MetricConfig = {
  "key": "public-pension-category2-insured-count",
  "title": "会社員や公務員として年金に加入する人の数",
  "unit": "千人",
  "category": "socialsecurity",
  "description": "会社員や公務員などの国民年金の第2号被保険者の数。",
  "note": "公的年金加入状況等調査による15歳以上の推計値で、住んでいる都道府県で数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「公的年金加入状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450461",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "会社員や公務員として年金に加入する人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450461",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040194608",
        "table": "2-1_都道府県別 公的年金加入状況（15歳以上）",
        "valueColumn": "第2表都道府県別公的年金加入状況/総数/加入者/第2号/被保険者",
        "dataYear": "2004〜2022年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450461.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-pension-category2-insured-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-pension-category2-insured-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-pension-category2-insured-count.json"
      }
    },
    "displayName": "厚生労働省「公的年金加入状況等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450461"
  },
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "この調査の統計表は、2022年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2004, 2013, 2016, 2022]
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
  "surveyId": "public-pension-enrollment-survey",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companyWithOutOfPrefectureBranchCount: MetricConfig = {
  "key": "company-with-out-of-prefecture-branch-count",
  "title": "他県にも支所を持つ企業の数",
  "unit": "社",
  "category": "economy",
  "description": "本所のある都道府県とは別の都道府県にも、支所・支社・支店を置いている会社の数。",
  "note": "会社の本所（本社）のある都道府県で数える。支所だけを置く会社は、その支所のある都道府県では数えない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省統計局「事業所・企業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "他県にも支所を持つ企業の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000000295285",
        "table": "12_企業産業（大分類），本所の所在地，支所の分布範囲（2区分）別企業数，事業所数及び男女別従業者数（複数事業所企業）－全国，都道府県，14大都市，12大都市圏",
        "valueColumn": "12MajorMetropolitanAreas-Multi-unitEnterprises/都道府県内のみに支所をもつ企業(続き)/Numberofpersonsengaged(continued)/企業数/うち支所/うち常用雇用者/Numberof/enterprises",
        "dataYear": "2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00200551.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric company-with-out-of-prefecture-branch-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric company-with-out-of-prefecture-branch-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/company-with-out-of-prefecture-branch-count.json"
      }
    },
    "displayName": "総務省統計局「事業所・企業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551"
  },
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "この集計を含む事業所・企業統計調査は2006年を最後に終わり、経済センサスに引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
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
  "surveyId": "establishment-enterprise-census-survey",
  "isActive": false
};

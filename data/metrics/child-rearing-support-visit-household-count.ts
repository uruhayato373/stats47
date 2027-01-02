import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childRearingSupportVisitHouseholdCount: MetricConfig = {
  "key": "child-rearing-support-visit-household-count",
  "title": "養育支援訪問を受けた家庭の数",
  "unit": "世帯",
  "category": "socialsecurity",
  "description": "養育の支援が必要とされ、1年度に養育支援訪問事業で訪問を受けた家庭の実数。",
  "note": "市町村が行う養育支援訪問事業の実績で、母子保健法による訪問など別の事業で対応した家庭は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「子どもを守る地域ネットワーク等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "養育支援訪問を受けた家庭の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000028831964",
        "table": "第73表 養育支援訪問事業で訪問した家庭数（平成24年度）（実家庭数）－うち特定妊婦の数（平成24年度）－市町村の割合，都道府県別",
        "valueColumn": "養育支援訪問事業で訪問した家庭数",
        "dataYear": "2012年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450277 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric child-rearing-support-visit-household-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric child-rearing-support-visit-household-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/child-rearing-support-visit-household-count.json"
      }
    },
    "displayName": "厚生労働省「子どもを守る地域ネットワーク等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277"
  },
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "同じ内容の調査が e-Stat の表計算ファイルに置かれているのは2013年の回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2012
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
  "surveyId": "child-protection-network-survey",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignChildrenSchoolingUnknownCount: MetricConfig = {
  "key": "foreign-children-schooling-unknown-count",
  "title": "就学の状況を市区町村が確認できない外国人の子供の数",
  "unit": "人",
  "category": "educationsports",
  "description": "小学生と中学生に当たる年齢の外国籍の子供のうち、訪問や連絡をしても会えないなどの理由で、市区町村の教育委員会が就学の状況を確認できていない子供の数。",
  "note": "学校に通っていないことを表す数ではない。教育委員会の確認の進め方によっても変わる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「外国人の子供の就学状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400205",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "就学の状況を市区町村が確認できない外国人の子供の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400205",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040478732",
        "table": "8_1-2-2.学齢相当の外国人の子供の就学状況の把握状況",
        "valueColumn": "5就学状況把握できず",
        "dataYear": "2023〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400205.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-children-schooling-unknown-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-children-schooling-unknown-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/foreign-children-schooling-unknown-count.json"
      }
    },
    "displayName": "文部科学省「外国人の子供の就学状況等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400205"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "都道府県と指定都市を合わせた県別の表は、2025年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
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
  "surveyId": "foreign-children-schooling-survey",
  "isActive": false
};

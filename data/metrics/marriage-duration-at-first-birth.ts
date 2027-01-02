import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marriageDurationAtFirstBirth: MetricConfig = {
  "key": "marriage-duration-at-first-birth",
  "title": "結婚から第1子が生まれるまでの年数",
  "unit": "年",
  "category": "population",
  "description": "結婚生活に入ってから第1子が生まれるまでの平均の年数。",
  "note": "結婚している夫婦の子だけを数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "結婚から第1子が生まれるまでの年数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000032110019",
        "table": "23_平均結婚期間，出生順位；平均初婚年齢，都道府県別 －令和元年－",
        "valueColumn": "出生に関する統計(人口動態統計特殊報告)/平均結婚期間/第1子",
        "dataYear": "1990〜2019年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450013.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric marriage-duration-at-first-birth --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric marriage-duration-at-first-birth --src-dir /tmp/stats47-estat-files --write-local --out /tmp/marriage-duration-at-first-birth.json"
      }
    },
    "displayName": "厚生労働省「人口動態統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013"
  },
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "人口動態統計特殊報告の出生の統計は、2021年度の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1990, 2000, 2004, 2009, 2019]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "vital-statistics",
  "isActive": false
};

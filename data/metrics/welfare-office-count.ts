import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const welfareOfficeCount: MetricConfig = {
  "key": "welfare-office-count",
  "title": "福祉事務所の数",
  "subtitle": "政令市・中核市の分を除く",
  "unit": "か所",
  "category": "socialsecurity",
  "description": "生活保護や子ども・障害者の福祉の窓口となる福祉事務所の数。",
  "note": "県の値は指定都市と中核市の福祉事務所を含まない（調査が別に集計している）。中核市になった市は新しい年の値から外れるため、年どうしの増減は比べにくい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「福祉事務所人員体制調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "福祉事務所の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031626530",
        "table": "1-1_福祉事務所数、（総数・郡部・市部）・管内人口階級・都道府県－指定都市－中核市別",
        "valueColumn": "総数",
        "dataYear": "2009〜2016年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450304 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric welfare-office-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric welfare-office-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/welfare-office-count.json"
      }
    },
    "displayName": "厚生労働省「福祉事務所人員体制調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304"
  },
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "福祉事務所の人員体制の調査は不定期で、e-Stat にある最も新しい回は2016年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2009, 2016]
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
  "surveyId": "welfare-office-staffing-survey",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignAffiliatedCompanyForeignEmployeeCount: MetricConfig = {
  "key": "foreign-affiliated-company-foreign-employee-count",
  "title": "外資系企業の事業所で働く外国人の数",
  "unit": "人",
  "category": "international",
  "description": "県内にある外資系企業の事業所で働く常時従業者のうち、外国人の数。",
  "note": "調査に回答した企業だけの値で、県内の外資系企業のすべてではない。本社ではなく事業所のある県で数える。年は調査の年。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「外資系企業動向調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550110",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "外資系企業の事業所で働く外国人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550110",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000032102920",
        "table": "５．従業者数_４－５（都道府県別（本社ベース、事業所ベース））",
        "valueColumn": "全産業/常時従業者数/うち外国人",
        "dataYear": "2017〜2020年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550110.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-affiliated-company-foreign-employee-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-affiliated-company-foreign-employee-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/foreign-affiliated-company-foreign-employee-count.json"
      }
    },
    "displayName": "経済産業省「外資系企業動向調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550110"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "都道府県別の従業者数を事業所の所在地で数えた表があるのは、e-Stat では2017年から2020年の回だけである"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2020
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
  "surveyId": "foreign-affiliated-company-survey",
  "isActive": false
};

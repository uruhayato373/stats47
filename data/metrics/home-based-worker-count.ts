import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeBasedWorkerCount: MetricConfig = {
  "key": "home-based-worker-count",
  "title": "家内労働者の数",
  "unit": "人",
  "category": "laborwage",
  "description": "製造業者や問屋などから部品や原材料を受け取り、自宅などで物の製造や加工をする人の数。各都道府県の労働局が把握した人数を数える。",
  "note": "補助する家族などは含まない。自営で仕事を受ける人やパソコンなどでの在宅ワークの人は対象外である。2015年と2016年の県別の表は e-Stat の表計算ファイルに無いため、値がない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「家内労働概況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450292",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "家内労働者の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450292",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040440892",
        "table": "3_都道府県別家内労働従事者数、家内労働者数、補助者数、委託者数及び代理人数",
        "valueColumn": "家内労働従事者数/家内労働者数/人",
        "dataYear": "2003〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450292.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric home-based-worker-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric home-based-worker-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/home-based-worker-count.json"
      }
    },
    "displayName": "厚生労働省「家内労働概況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450292"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は2025年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2017, 2018, 2019, 2021, 2022, 2023, 2024, 2025]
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
  "surveyId": "home-based-work-survey",
  "isActive": false
};

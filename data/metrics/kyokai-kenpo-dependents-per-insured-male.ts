import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kyokaiKenpoDependentsPerInsuredMale: MetricConfig = {
  "key": "kyokai-kenpo-dependents-per-insured-male",
  "title": "協会けんぽの加入者1人が扶養する家族の人数",
  "subtitle": "男性",
  "unit": "人",
  "category": "socialsecurity",
  "description": "協会けんぽに加入して働く男性（被保険者）1人当たりの、扶養される家族（被扶養者）の数。",
  "note": "協会けんぽ（2008年9月までは政府管掌健康保険）の加入者だけの値で、大企業の健康保険組合や公務員の共済組合は含まない。毎年10月1日現在の値。2018〜2023年などは県別の表計算ファイルが無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「健康保険・船員保険被保険者実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450391",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "協会けんぽの加入者1人が扶養する家族の人数（男性）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450391",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040537563",
        "table": "第８表 都道府県別・被保険者の年齢階級別・性別、被保険者数、平均年齢、被扶養者数及び扶養率",
        "valueColumn": "第8表(続)都道府県別・被保険者の年齢階級別・性別、被保険者数、平均年齢、被扶養者数及び扶養率/協会(一般)/扶養率/(人)",
        "dataYear": "2001〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450391.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric kyokai-kenpo-dependents-per-insured-male --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric kyokai-kenpo-dependents-per-insured-male --src-dir /tmp/stats47-estat-files --write-local --out /tmp/kyokai-kenpo-dependents-per-insured-male.json"
      }
    },
    "displayName": "厚生労働省「健康保険・船員保険被保険者実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450391"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は、2025年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2001, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2017, 2024, 2025]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "health-insurance-insured-survey",
  "isActive": false
};

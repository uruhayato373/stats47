import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kyokaiKenpoDependentAverageAge: MetricConfig = {
  "key": "kyokai-kenpo-dependent-average-age",
  "title": "協会けんぽで扶養される家族の平均年齢",
  "unit": "歳",
  "category": "socialsecurity",
  "description": "協会けんぽの加入者に扶養される家族（被扶養者）の平均年齢。",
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
      "description": "協会けんぽで扶養される家族の平均年齢の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450391",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040537564",
        "table": "第９表 都道府県別・被扶養者の年齢階級別・性別、被扶養者数及び平均年齢",
        "valueColumn": "第9表都道府県別・被扶養者の年齢階級別・性別、被扶養者数及び平均年齢/協会(一般)/平均年齢/(歳)",
        "dataYear": "2009〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450391.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric kyokai-kenpo-dependent-average-age --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric kyokai-kenpo-dependent-average-age --src-dir /tmp/stats47-estat-files --write-local --out /tmp/kyokai-kenpo-dependent-average-age.json"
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
    "years": [2009, 2011, 2012, 2013, 2014, 2017, 2024, 2025]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "health-insurance-insured-survey",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const olderBrideFirstMarriageRate: MetricConfig = {
  "key": "older-bride-first-marriage-rate",
  "title": "妻が年上の結婚の割合",
  "unit": "％",
  "category": "population",
  "description": "夫婦とも初婚の結婚のうち、妻が夫より年上の結婚の割合。",
  "note": "届け出た年に結婚生活に入った夫婦だけでなく、その年に届け出た結婚をすべて数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "妻が年上の結婚の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000031521707",
        "table": "19_婚姻件数・構成割合，初婚夫妻の年齢差・都道府県・年次別 －平成２・７・12・17・22・27年－",
        "valueColumn": "平成27年2015/構成割合(%)/Percentage(%)/妻年上/Olderbride",
        "dataYear": "1975〜2015年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450013.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric older-bride-first-marriage-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric older-bride-first-marriage-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/older-bride-first-marriage-rate.json"
      }
    },
    "displayName": "厚生労働省「人口動態統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013"
  },
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "人口動態統計特殊報告の婚姻の統計は、2016年度の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1975, 1985, 1990, 1995, 2000, 2005, 2010, 2015]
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
  "surveyId": "vital-statistics",
  "isActive": false
};

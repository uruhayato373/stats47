import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pregnancyBeforeMarriageFirstBirthRate: MetricConfig = {
  "key": "pregnancy-before-marriage-first-birth-rate",
  "title": "結婚より先に妊娠した第1子の割合",
  "unit": "％",
  "category": "population",
  "description": "結婚している夫婦に生まれた第1子のうち、結婚してからの期間が妊娠の期間より短い子の割合。",
  "note": "結婚の期間は平均的な週数とみなして推計した値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "結婚より先に妊娠した第1子の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000032110020",
        "table": "24_結婚期間が妊娠期間より短い出生数（推計），及び嫡出第１子出生に占める割合・嫡出第１子出生数，都道府県別 －令和元年－",
        "valueColumn": "嫡出第1子出生に占める割合/平均的な結婚/週数の場合",
        "dataYear": "2004〜2019年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450013.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric pregnancy-before-marriage-first-birth-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric pregnancy-before-marriage-first-birth-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/pregnancy-before-marriage-first-birth-rate.json"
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
    "years": [2004, 2009, 2019]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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

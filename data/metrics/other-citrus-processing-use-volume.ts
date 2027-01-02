import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherCitrusProcessingUseVolume: MetricConfig = {
  "key": "other-citrus-processing-use-volume",
  "title": "加工に回されたみかん以外のかんきつの量",
  "unit": "t",
  "category": "agriculture",
  "description": "温州みかん以外のかんきつ類のうち、ジュースや調味料などの加工向けに出荷した量。",
  "note": "特産果樹生産動態等調査の値。温州みかんは含まない。いよかん、不知火、ゆず、レモンなどの合計。2006年産までは対象の種類が少なく、値の水準が違うため載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産果樹生産動態等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "加工に回されたみかん以外のかんきつの量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040426409",
        "table": "特産果樹生産出荷実績調査_2-2_種類別栽培状況（都道府県）_１） かんきつ類の果樹計",
        "valueColumn": "出荷量/うち加工向け/t",
        "dataYear": "2007〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500503.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric other-citrus-processing-use-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric other-citrus-processing-use-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/other-citrus-processing-use-volume.json"
      }
    },
    "displayName": "農林水産省「特産果樹生産動態等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "2023年産の調査が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "special-fruit-production-survey",
  "isActive": false
};

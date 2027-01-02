import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rabiesVaccinationCertificatesCalendarYear: MetricConfig = {
  "key": "rabies-vaccination-certificates-calendar-year",
  "title": "狂犬病の予防注射済票の交付数",
  "subtitle": "暦年の集計",
  "unit": "件",
  "category": "socialsecurity",
  "description": "1年間に狂犬病の予防注射を受けた犬に交付された注射済票の数。",
  "note": "1月から12月までで数えた値で、年度で数える衛生行政報告例の交付数とはつながらない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「地域保健事業報告（保健所運営報告）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "狂犬病の予防注射済票の交付数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002483249",
        "table": "fuhyo-1_狂犬病予防注射済票交付数，都道府県別",
        "valueColumn": "保健所運営報告/狂犬病予防注射済票交付数,都道府県別/総数",
        "dataYear": "1996年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450030 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rabies-vaccination-certificates-calendar-year --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rabies-vaccination-certificates-calendar-year --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rabies-vaccination-certificates-calendar-year.json"
      }
    },
    "displayName": "厚生労働省「地域保健事業報告（保健所運営報告）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030"
  },
  "seriesEnd": {
    "lastYear": 1996,
    "reason": "保健所運営報告の暦年の集計は1996年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 1996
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
  "surveyId": "public-health-center-report",
  "isActive": false
};

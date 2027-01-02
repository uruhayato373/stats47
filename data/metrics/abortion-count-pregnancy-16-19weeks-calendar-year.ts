import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const abortionCountPregnancy1619weeksCalendarYear: MetricConfig = {
  "key": "abortion-count-pregnancy-16-19weeks-calendar-year",
  "title": "妊娠16〜19週の人工妊娠中絶の件数",
  "subtitle": "暦年の集計",
  "unit": "件",
  "category": "socialsecurity",
  "description": "1年間に届け出られた人工妊娠中絶のうち、妊娠16〜19週に行われた件数。",
  "note": "医師からの届出を1月から12月までで数えた値で、年度で数える衛生行政報告例の件数とはつながらない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「母体保護統計報告」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450029",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "妊娠16〜19週の人工妊娠中絶の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450029",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384120",
        "table": "11_都道府県、妊娠週数別人工妊娠中絶件数",
        "valueColumn": "平成13年/都道府県、妊娠週数別人工妊娠中絶件数/16-19週",
        "dataYear": "1996〜2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450029 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric abortion-count-pregnancy-16-19weeks-calendar-year --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric abortion-count-pregnancy-16-19weeks-calendar-year --src-dir /tmp/stats47-estat-files --write-local --out /tmp/abortion-count-pregnancy-16-19weeks-calendar-year.json"
      }
    },
    "displayName": "厚生労働省「母体保護統計報告」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450029"
  },
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "母体保護統計報告は2002年から衛生行政報告例に移り、年度の集計に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 2001
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "maternal-protection-statistics",
  "isActive": false
};

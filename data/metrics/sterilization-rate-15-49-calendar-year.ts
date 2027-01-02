import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sterilizationRate1549CalendarYear: MetricConfig = {
  "key": "sterilization-rate-15-49-calendar-year",
  "title": "不妊手術の実施率",
  "subtitle": "暦年の集計",
  "unit": "件（人口10万対）",
  "category": "socialsecurity",
  "description": "15歳以上50歳未満の人口10万人あたりの、1年間の不妊手術の件数。",
  "note": "男女を合わせた人口で割った率。1975年より前の沖縄県の値は無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「母体保護統計報告」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450029",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "不妊手術の実施率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450029",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384138",
        "table": "7_都道府県、年次別不妊手術実施率（１５歳以上５０歳未満人口１０万対）",
        "valueColumn": "母体保護統計報告/都道府県、年次別不妊手術実施率(15歳以上50歳未満人口10万対)/平成13年/('01)",
        "dataYear": "1955〜2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450029 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sterilization-rate-15-49-calendar-year --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sterilization-rate-15-49-calendar-year --src-dir /tmp/stats47-estat-files --write-local --out /tmp/sterilization-rate-15-49-calendar-year.json"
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
    "years": [1955, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "maternal-protection-statistics",
  "isActive": false
};

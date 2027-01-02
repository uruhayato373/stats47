import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentistlessDistrictElderlyHouseholdShare: MetricConfig = {
  "key": "dentistless-district-elderly-household-share",
  "title": "無歯科医地区などの高齢者世帯の割合",
  "unit": "％",
  "category": "socialsecurity",
  "description": "無歯科医地区と準無歯科医地区の世帯のうち、高齢者世帯の割合。",
  "note": "無歯科医地区は、歯科医療機関が無く、中心から半径4kmの区域に50人以上が住み、歯科医療機関を容易に利用できない地区。該当する地区の無い県は順位に入れていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「無歯科医地区等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "無歯科医地区などの高齢者世帯の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040482555",
        "table": "6. 世帯数（総世帯数、高齢者世帯数、自動車（船）保有世帯数）",
        "valueColumn": "合計/高齢者世帯数/世帯率(B/A)",
        "dataYear": "2019〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450132.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dentistless-district-elderly-household-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dentistless-district-elderly-household-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/dentistless-district-elderly-household-share.json"
      }
    },
    "displayName": "厚生労働省「無歯科医地区等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は2025年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2019, 2022, 2025]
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
  "surveyId": "dentistless-district-survey",
  "isActive": false
};

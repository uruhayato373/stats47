import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicJuniorHighSchoolTeacherLibrarianSmallSchoolRate: MetricConfig = {
  "key": "public-junior-high-school-teacher-librarian-small-school-rate",
  "title": "小規模な公立中学校で司書教諭を置く学校の割合",
  "subtitle": "11学級以下",
  "unit": "％",
  "category": "educationsports",
  "description": "11学級以下の公立中学校のうち、学校図書館の専門的な職務を担う司書教諭を発令している学校の割合。",
  "note": "2020年5月1日現在の値。司書教諭は12学級以上の学校に必ず置くことになっており、11学級以下の学校では当分の間置かないことができる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「学校図書館の現状に関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400204",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "小規模な公立中学校で司書教諭を置く学校の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400204",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000032125093",
        "table": "20_公立学校における司書教諭発令状況及び学校司書配置状況（都道府県別）（令和2年5月1日現在）",
        "valueColumn": "※令和2年5月1日現在/司書教諭/11学級以下の学校/発令率(%)",
        "dataYear": "2020年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400204.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-junior-high-school-teacher-librarian-small-school-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-junior-high-school-teacher-librarian-small-school-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-junior-high-school-teacher-librarian-small-school-rate.json"
      }
    },
    "displayName": "文部科学省「学校図書館の現状に関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400204"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "県別の司書の配置状況の表は、2020年度の回だけが e-Stat の表計算ファイルにある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "fiscal",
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
  "surveyId": "school-library-survey",
  "isActive": false
};

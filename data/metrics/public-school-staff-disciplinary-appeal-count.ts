import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSchoolStaffDisciplinaryAppealCount: MetricConfig = {
  "key": "public-school-staff-disciplinary-appeal-count",
  "title": "公立学校の教職員による処分の審査請求の件数",
  "unit": "件",
  "category": "educationsports",
  "description": "公立学校の教職員が、懲戒処分などの不利益な処分を不服として人事委員会などに申し立て、審理が続いている審査請求の件数。",
  "note": "政令指定都市の教育委員会の分は含まないため、政令指定都市がある県は実際より少ない。過去に申し立てられて続いている件数を含む。2010年度までは、件数が無い県を順位に入れていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「公立学校教職員の人事行政状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "公立学校の教職員による処分の審査請求の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031943433",
        "table": "表3 不利益処分審査請求の県市別係属状況",
        "valueColumn": "件数/(件)",
        "dataYear": "2004〜2019年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400301.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-disciplinary-appeal-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-disciplinary-appeal-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-school-staff-disciplinary-appeal-count.json"
      }
    },
    "displayName": "文部科学省「公立学校教職員の人事行政状況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301"
  },
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "係争中の事件の県別の表は、2019年度の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2004, 2006, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2018, 2019]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "school-staff-personnel-administration-survey",
  "isActive": false
};

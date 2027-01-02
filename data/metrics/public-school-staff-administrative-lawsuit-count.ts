import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSchoolStaffAdministrativeLawsuitCount: MetricConfig = {
  "key": "public-school-staff-administrative-lawsuit-count",
  "title": "公立学校の教職員をめぐる係争中の行政訴訟の件数",
  "unit": "件",
  "category": "educationsports",
  "description": "公立学校の教職員の処分の取り消しや学校事故の損害賠償などをめぐり、裁判所で係争中の行政訴訟の件数。",
  "note": "政令指定都市の教育委員会の分は含まないため、政令指定都市がある県は実際より少ない。年度ごとの調査の時点で係争中の件数。2004〜2007年度は、件数が無い県を順位に入れていない。2015〜2017年度の表は表計算ファイルに無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「公立学校教職員の人事行政状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "公立学校の教職員をめぐる係争中の行政訴訟の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031943431",
        "table": "表1 行政事件訴訟の県市別係属状況",
        "valueColumn": "件数/(件)",
        "dataYear": "2004〜2019年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400301.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-administrative-lawsuit-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-administrative-lawsuit-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-school-staff-administrative-lawsuit-count.json"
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
    "years": [2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2018, 2019]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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

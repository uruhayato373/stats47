import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSchoolStaffMentalIllnessLeaveCount: MetricConfig = {
  "key": "public-school-staff-mental-illness-leave-count",
  "title": "精神疾患で休職した公立学校の教職員の数",
  "unit": "人",
  "category": "educationsports",
  "description": "公立の小学校、中学校、高校、特別支援学校などの教職員のうち、1年度の間に精神疾患で休職の扱いになった人の数。",
  "note": "政令指定都市の教育委員会の分は含まないため、政令指定都市がある県は実際より少ない。病気休職をした人の内数。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「公立学校教職員の人事行政状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "精神疾患で休職した公立学校の教職員の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000001199526",
        "table": "2．分限処分の状況_表9 分限処分の状況一覧（平成17年度）",
        "valueColumn": "分限処分の種類/休職/病気休職/(うち精神性疾患)",
        "dataYear": "2003〜2005年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400301.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-mental-illness-leave-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-mental-illness-leave-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-school-staff-mental-illness-leave-count.json"
      }
    },
    "displayName": "文部科学省「公立学校教職員の人事行政状況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301"
  },
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "処分の状況を県別にまとめた統計表は、2005年度の回を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2005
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

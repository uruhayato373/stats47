import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSchoolStaffDisciplinedCount: MetricConfig = {
  "key": "public-school-staff-disciplined-count",
  "title": "懲戒処分を受けた公立学校の教職員の数",
  "unit": "人",
  "category": "educationsports",
  "description": "公立の小学校、中学校、高校、特別支援学校などの教職員のうち、1年度の間に免職、停職、減給、戒告のいずれかの懲戒処分を受けた人の数。",
  "note": "政令指定都市の教育委員会の分は含まないため、政令指定都市がある県は実際より少ない。部下の監督責任による処分と、訓告などの軽い措置は含まない。教職員の多い県ほど多くなりやすい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「公立学校教職員の人事行政状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "懲戒処分を受けた公立学校の教職員の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400301",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000001199518",
        "table": "1．懲戒処分等の状況_表1 懲戒処分等の状況一覧（平成17年度）",
        "valueColumn": "合計/戒告",
        "dataYear": "2003〜2005年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400301.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-disciplined-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-school-staff-disciplined-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-school-staff-disciplined-count.json"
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

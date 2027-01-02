import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandConversionToGolfCourseArea: MetricConfig = {
  "key": "farmland-conversion-to-golf-course-area",
  "title": "ゴルフ場に転用した農地の面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "ゴルフ場の用地にするため、農地以外に転用された農地の1年間の面積。",
  "note": "転用の無い県は0。ゴルフ場以外のレジャー施設は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ゴルフ場に転用した農地の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040414265",
        "table": "農地法による権利移動の各種構成別編（都道府県別、ブロック別）_5-8_用途別の農地等の転用 用途別の農地転用面積の合計",
        "valueColumn": "商業サービス等用地/ゴルフ場",
        "dataYear": "2003〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500601 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-conversion-to-golf-course-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-conversion-to-golf-course-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/farmland-conversion-to-golf-course-area.json"
      }
    },
    "displayName": "農林水産省「農地の権利移動・借賃等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "農地の権利移動・借賃等調査の2023年の値が e-Stat にある最新の回"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2017, 2018, 2019, 2020, 2021, 2022, 2023]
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
  "surveyId": "farmland-transfer-survey",
  "isActive": false
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentistlessDistrictTransitTimeToDentist: MetricConfig = {
  "key": "dentistless-district-transit-time-to-dentist",
  "title": "無歯科医地区から最寄りの歯科まで公共交通でかかる時間",
  "unit": "分",
  "category": "socialsecurity",
  "description": "無歯科医地区と準無歯科医地区から、最寄りの歯科医療機関まで公共交通機関で行くときの平均の所要時間。",
  "note": "無歯科医地区は、歯科医療機関が無く、中心から半径4kmの区域に50人以上が住み、歯科医療機関を容易に利用できない地区。公共交通機関を使えない地区は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「無歯科医地区等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "無歯科医地区から最寄りの歯科まで公共交通でかかる時間の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031950323",
        "table": "17無歯科医地区数、公共交通機関を利用した場合の最寄歯科医療機関までの距離",
        "valueColumn": "平均時間(分)",
        "dataYear": "2014年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450132.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dentistless-district-transit-time-to-dentist --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dentistless-district-transit-time-to-dentist --src-dir /tmp/stats47-estat-files --write-local --out /tmp/dentistless-district-transit-time-to-dentist.json"
      }
    },
    "displayName": "厚生労働省「無歯科医地区等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132"
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "最寄りの歯科医療機関までの距離と時間の県別の表は、2014年の回だけが e-Stat の表計算ファイルにある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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

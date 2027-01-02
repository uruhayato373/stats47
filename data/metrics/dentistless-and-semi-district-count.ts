import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentistlessAndSemiDistrictCount: MetricConfig = {
  "key": "dentistless-and-semi-district-count",
  "title": "無歯科医地区とそれに準じる地区の数",
  "unit": "地区",
  "category": "socialsecurity",
  "description": "無歯科医地区と、歯科医療の確保が同じように必要だと県が判断した準無歯科医地区を合わせた数。",
  "note": "無歯科医地区は、歯科医療機関が無く、中心から半径4kmの区域に50人以上が住み、歯科医療機関を容易に利用できない地区。2014年と2019年は、該当する地区の無い県は表に載っていないため順位に入れていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「無歯科医地区等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "無歯科医地区とそれに準じる地区の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450132",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040482550",
        "table": "1. 都道府県別・人口規模別、無歯科医地区等数",
        "valueColumn": "(令和7年10月末日)/合計",
        "dataYear": "2014〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450132.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dentistless-and-semi-district-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dentistless-and-semi-district-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/dentistless-and-semi-district-count.json"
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
    "years": [2014, 2019, 2022, 2025]
  },
  "yearFormat": "calendar",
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
  "surveyId": "dentistless-district-survey",
  "isActive": false
};

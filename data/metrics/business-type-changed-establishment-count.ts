import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const businessTypeChangedEstablishmentCount: MetricConfig = {
  "key": "business-type-changed-establishment-count",
  "title": "事業の内容を変えた事業所の数",
  "unit": "事業所",
  "category": "economy",
  "description": "1999年と2001年のどちらの調査でも営業していた民営の事業所のうち、その間に主な事業の産業の分類が変わった事業所の数。",
  "note": "主な事業が別の産業の分類に移った事業所を数える。市区町村の値は、事業内容が分からない事業所を除いた特別集計による。調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省統計局「事業所・企業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "事業の内容を変えた事業所の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000000295444",
        "table": "1_経営組織（7区分）・従業者規模（10区分），存続（事業の転換の有無別）・新設・廃業別事業所数及び従業者数［民営］－全国，都道府県（平成13年・11年）",
        "valueColumn": "事業所数/存続事業所/平成11年/事業の転換/(%)/あり",
        "dataYear": "2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00200551 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric business-type-changed-establishment-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric business-type-changed-establishment-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/business-type-changed-establishment-count.json"
      }
    },
    "displayName": "総務省統計局「事業所・企業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551"
  },
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "事業所・企業統計調査でこの項目の県別の表を確かめられた最後の回が2001年"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2001,
    "to": 2001
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "establishment-enterprise-census-survey",
  "isActive": false,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000041613",
    "cdCat01": "006",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041613"
  }
};

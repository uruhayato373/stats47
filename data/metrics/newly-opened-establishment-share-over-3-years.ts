import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newlyOpenedEstablishmentShareOver3Years: MetricConfig = {
  "key": "newly-opened-establishment-share-over-3-years",
  "title": "約3年間に新しくできた事業所の割合",
  "unit": "％",
  "category": "economy",
  "description": "1999年の民営の事業所のうち、1996年の調査の後に新しくできた事業所の割合。",
  "note": "1996年10月から1999年7月までの約3年間の数で、1年当たりの割合ではない。市区町村の値は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省統計局「事業所・企業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "約3年間に新しくできた事業所の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000000296018",
        "table": "1_経営組織（7区分）・従業者規模（9区分），存続・新設・廃業別事業所数及び従業者数[民営]－全国，都道府県（平成11年・8年）",
        "valueColumn": "事業所数Numberofestablishments/新設事業所/Change/Newly-organized/割合/(%)/Ratio",
        "dataYear": "1999年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00200551 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric newly-opened-establishment-share-over-3-years --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric newly-opened-establishment-share-over-3-years --src-dir /tmp/stats47-estat-files --write-local --out /tmp/newly-opened-establishment-share-over-3-years.json"
      }
    },
    "displayName": "総務省統計局「事業所・企業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551"
  },
  "seriesEnd": {
    "lastYear": 1999,
    "reason": "事業所・企業統計調査でこの項目の県別の表を確かめられた最後の回が1999年"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 1999,
    "to": 1999
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "establishment-enterprise-census-survey",
  "isActive": false,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000041273",
    "cdCat01": "008",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041273"
  }
};

import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newlyOpenedEstablishmentCountOver3Years: MetricConfig = {
  "key": "newly-opened-establishment-count-over-3-years",
  "title": "約3年間に新しくできた事業所の数",
  "unit": "事業所",
  "category": "economy",
  "description": "前回の調査からの約3年間に新しくできた民営の事業所の数。1999年は1996年10月から1999年7月まで、2004年は2001年10月から2004年6月までの数。",
  "note": "前回の調査の後にできて、今回の調査までになくなった事業所は数えない。市区町村の値は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省統計局「事業所・企業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "約3年間に新しくできた事業所の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000000290183",
        "table": "1_経営組織（8区分），存続・新設・廃業別民営事業所数及び男女別従業者数－全国，都道府県，13大都市圏（平成16年・13年）",
        "valueColumn": "事業所数/Numberofestablishments/存続事業所/新設事業所/平成13年/(%)/Newly-/organized",
        "dataYear": "1999〜2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00200551 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric newly-opened-establishment-count-over-3-years --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric newly-opened-establishment-count-over-3-years --src-dir /tmp/stats47-estat-files --write-local --out /tmp/newly-opened-establishment-count-over-3-years.json"
      }
    },
    "displayName": "総務省統計局「事業所・企業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "事業所・企業統計調査でこの項目の県別の表を確かめられた最後の回が2004年"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1999,
      2004
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
    "statsDataId": "0000041658",
    "cdCat01": "007",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041658"
  },
  "supplementalSources": [
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041273",
        "cdCat01": "007",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041273"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ]
};

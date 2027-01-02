import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retailStores6000sqmOrMoreSales: MetricConfig = {
  "key": "retail-stores-6000sqm-or-more-sales",
  "title": "売場面積6000㎡以上の小売店の年間販売額",
  "unit": "百万円",
  "category": "commercial",
  "description": "売場が6000平方メートル以上ある小売店が、1年間に売った商品の金額。",
  "note": "商業統計調査の2004年の値。個人の店と会社の店の両方を含む。店の数が少なく金額が伏せられた県は、値が無いものとして扱う。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「商業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "売場面積6000㎡以上の小売店の年間販売額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002266908",
        "table": "統計表_11_第2巻 産業編（都道府県表）",
        "valueColumn": "6000m2以上/6000m2andover/年間商品販売額/Annualsalesofgoods(Millionyen)/百万円",
        "dataYear": "2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550020.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric retail-stores-6000sqm-or-more-sales --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric retail-stores-6000sqm-or-more-sales --src-dir /tmp/stats47-estat-files --write-local --out /tmp/retail-stores-6000sqm-or-more-sales.json"
      }
    },
    "displayName": "経済産業省「商業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "2004年の商業統計調査の結果表から作った。同じ区分の県別の値を表計算ファイルで取得できたのは、この回だけである"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2004
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "commercial-statistics",
  "isActive": false
};

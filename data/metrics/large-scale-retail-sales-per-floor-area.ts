import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeScaleRetailSalesPerFloorArea: MetricConfig = {
  "key": "large-scale-retail-sales-per-floor-area",
  "title": "大規模小売店舗の売場1㎡当たりの年間販売額",
  "unit": "万円",
  "category": "commercial",
  "description": "大規模小売店舗の中にある小売店が、売場1平方メートル当たりで1年間に売った商品の金額。",
  "note": "商業統計調査の2002年の値。店舗の建物全体の売場面積が1000平方メートルを超える店舗が対象で、中に入る小売店の合計から計算されている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「商業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "大規模小売店舗の売場1㎡当たりの年間販売額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002269942",
        "table": "立地環境特性別統計編(小売業)_5_統計表",
        "valueColumn": "大規模小売店舗/販売効率/売場面積1m2当たり年間商品販売額/(万円)",
        "dataYear": "2002年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550020.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric large-scale-retail-sales-per-floor-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric large-scale-retail-sales-per-floor-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/large-scale-retail-sales-per-floor-area.json"
      }
    },
    "displayName": "経済産業省「商業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020"
  },
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "2002年の立地環境特性別統計編から作った。同じ区分の県別の値を表計算ファイルで取得できたのは、この回だけである"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2002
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
  "surveyId": "commercial-statistics",
  "isActive": false
};

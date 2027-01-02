import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commercialEstablishmentsWithoutBranchesCount: MetricConfig = {
  "key": "commercial-establishments-without-branches-count",
  "title": "支店を持たない卸売・小売の事業所の数",
  "unit": "事業所",
  "category": "commercial",
  "description": "本店や支店の関係が無く、1か所だけで営業している卸売業と小売業の事業所の数。",
  "note": "商業統計調査の2004年の値。個人の店と会社の店の両方を含む。卸売業と小売業を合わせた数である。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「商業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "支店を持たない卸売・小売の事業所の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002266908",
        "table": "統計表_11_第2巻 産業編（都道府県表）",
        "valueColumn": "事業所数Numberofestablishments/単独事業所(支店を持たない事業所)/Single-unitestablishment(Establishmentswithoutbranches)",
        "dataYear": "2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550020.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric commercial-establishments-without-branches-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric commercial-establishments-without-branches-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/commercial-establishments-without-branches-count.json"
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
    "colorScheme": "interpolateGreens",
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

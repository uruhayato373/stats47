import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const paddyFieldLeaseRentPer10a: MetricConfig = {
  "key": "paddy-field-lease-rent-per-10a",
  "title": "田を借りるときの賃料(10a当たり)",
  "unit": "円",
  "category": "agriculture",
  "description": "田を借りて耕作するときに、1年間に払う賃料の10a当たりの水準。",
  "note": "賃借権を設定した農地で実際に取り決められた借り賃の水準。お金のやり取りの無い貸し借りは含まない。農地バンクを通した貸し借りは別に集計されていて含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "田を借りるときの賃料(10a当たり)の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040248030",
        "table": "[参考]_5_借賃の水準（百円／10a当たり）",
        "valueColumn": "田",
        "dataYear": "2010〜2022年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500609.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric paddy-field-lease-rent-per-10a --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric paddy-field-lease-rent-per-10a --src-dir /tmp/stats47-estat-files --write-local --out /tmp/paddy-field-lease-rent-per-10a.json"
      }
    },
    "displayName": "農林水産省「農地の権利移動・借賃等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609"
  },
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "2023年の表は三重県の値が前の年までの約10倍で、正しい値を確かめられず載せていない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2022
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "farmland-transfer-survey",
  "isActive": false
};
